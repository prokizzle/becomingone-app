import Combine
import XCTest
@testable import MeditationAudioKit

@MainActor
final class ComposedStrategyLifecycleTests: XCTestCase {

    private var cancellables: Set<AnyCancellable> = []

    override func tearDown() async throws {
        cancellables.removeAll()
        try await super.tearDown()
    }

    private func chunk(_ id: String, _ order: Int, _ duration: Double) -> Chunk {
        Chunk(
            id: id,
            meditationId: nil,
            audioUrl: URL(string: "https://example.com/\(id).mp3")!,
            duration: duration,
            themes: [],
            order: order,
            function: .body,
            subtypeId: nil
        )
    }

    func testPrepareWithEmptyChunksThrows() async {
        let s = ComposedStrategy(chunks: [], audioEngineFactory: { MockAudioEngine() })
        do {
            try await s.prepare()
            XCTFail("expected throw")
        } catch let error as ComposedStrategyError {
            XCTAssertEqual(error.errorDescription, ComposedStrategyError.noChunks.errorDescription)
        } catch {
            XCTFail("unexpected error: \(error)")
        }
    }

    func testPrepareTransitionsToReady() async throws {
        let s = ComposedStrategy(
            chunks: [chunk("a", 0, 10), chunk("b", 1, 20)],
            audioEngineFactory: { MockAudioEngine() }
        )
        var states: [PlaybackState] = []
        s.statePublisher.sink { states.append($0) }.store(in: &cancellables)
        try await s.prepare()
        XCTAssertTrue(states.contains(.loading))
        XCTAssertTrue(states.contains(.ready))
    }

    func testPrepareFailurePropagatesError() async {
        let factory: () -> AudioEngine = {
            let mock = MockAudioEngine()
            mock.shouldFailOnLoad = true
            return mock
        }
        let s = ComposedStrategy(
            chunks: [chunk("a", 0, 10)],
            audioEngineFactory: factory
        )
        var states: [PlaybackState] = []
        s.statePublisher.sink { states.append($0) }.store(in: &cancellables)
        do {
            try await s.prepare()
            XCTFail("expected throw")
        } catch {
            // ok
        }
        XCTAssertTrue(states.contains(where: {
            if case .error = $0 { return true } else { return false }
        }))
    }

    func testPlayThenPauseTransitions() async throws {
        let s = ComposedStrategy(
            chunks: [chunk("a", 0, 10)],
            audioEngineFactory: { MockAudioEngine() }
        )
        try await s.prepare()
        var states: [PlaybackState] = []
        s.statePublisher.sink { states.append($0) }.store(in: &cancellables)
        s.play()
        XCTAssertTrue(states.contains(.playing))
        s.pause()
        XCTAssertTrue(states.contains(.paused))
    }

    func testPlayFromNonInteractableStateIsNoop() async throws {
        // Fresh strategy is .idle, which is not interactable — play should bail.
        let s = ComposedStrategy(
            chunks: [chunk("a", 0, 10)],
            audioEngineFactory: { MockAudioEngine() }
        )
        var states: [PlaybackState] = []
        s.statePublisher.sink { states.append($0) }.store(in: &cancellables)
        s.play()
        XCTAssertFalse(states.contains(.playing))
    }

    func testPauseWhenNotPlayingIsNoop() async throws {
        let s = ComposedStrategy(
            chunks: [chunk("a", 0, 10)],
            audioEngineFactory: { MockAudioEngine() }
        )
        try await s.prepare()
        var states: [PlaybackState] = []
        s.statePublisher.sink { states.append($0) }.store(in: &cancellables)
        s.pause()
        XCTAssertFalse(states.contains(.paused))
    }

    func testStopResetsToIdle() async throws {
        let s = ComposedStrategy(
            chunks: [chunk("a", 0, 10)],
            audioEngineFactory: { MockAudioEngine() }
        )
        try await s.prepare()
        s.play()
        var states: [PlaybackState] = []
        s.statePublisher.sink { states.append($0) }.store(in: &cancellables)
        s.stop()
        XCTAssertEqual(states.last, .idle)
    }

    func testDurationSumsChunksAndSilenceGaps() {
        let s = ComposedStrategy(
            chunks: [chunk("a", 0, 10), chunk("b", 1, 20), chunk("c", 2, 30)],
            silenceBetweenChunks: 5,
            audioEngineFactory: { MockAudioEngine() }
        )
        XCTAssertEqual(s.duration, 10 + 20 + 30 + 5 + 5, accuracy: 0.001)
    }

    func testDurationWithSingleChunkIgnoresSilence() {
        let s = ComposedStrategy(
            chunks: [chunk("only", 0, 42)],
            silenceBetweenChunks: 99,
            audioEngineFactory: { MockAudioEngine() }
        )
        XCTAssertEqual(s.duration, 42, accuracy: 0.001)
    }

    func testCurrentChunkStartsAtFirst() {
        let s = ComposedStrategy(
            chunks: [chunk("a", 0, 10), chunk("b", 1, 20)],
            audioEngineFactory: { MockAudioEngine() }
        )
        XCTAssertEqual(s.currentChunk?.id, "a")
    }

    func testCurrentChunkNilForEmptyChunks() {
        let s = ComposedStrategy(chunks: [], audioEngineFactory: { MockAudioEngine() })
        XCTAssertNil(s.currentChunk)
    }

    func testChunksAreSortedByOrderOnInit() {
        let s = ComposedStrategy(
            chunks: [chunk("c", 2, 30), chunk("a", 0, 10), chunk("b", 1, 20)],
            audioEngineFactory: { MockAudioEngine() }
        )
        XCTAssertEqual(s.chunks.map(\.id), ["a", "b", "c"])
    }

    func testSeekInsideCurrentChunkUpdatesProgress() async throws {
        let s = ComposedStrategy(
            chunks: [chunk("a", 0, 10), chunk("b", 1, 10)],
            audioEngineFactory: { MockAudioEngine() }
        )
        try await s.prepare()
        var progresses: [Double] = []
        s.progressPublisher.sink { progresses.append($0) }.store(in: &cancellables)
        s.seek(to: 0.25) // 5s — still in chunk 0
        XCTAssertTrue(progresses.contains(where: { abs($0 - 0.25) < 0.01 }))
    }

    func testSeekClampsOutOfRangeWithoutCrashing() async throws {
        let s = ComposedStrategy(
            chunks: [chunk("a", 0, 10)],
            audioEngineFactory: { MockAudioEngine() }
        )
        try await s.prepare()
        s.seek(to: -1.5)
        s.seek(to: 99)
        // No crash and remains in a valid state.
        var states: [PlaybackState] = []
        s.statePublisher.sink { states.append($0) }.store(in: &cancellables)
        XCTAssertEqual(states.first, .ready)
    }

    func testSeekIgnoredFromNonInteractableState() {
        let s = ComposedStrategy(
            chunks: [chunk("a", 0, 10)],
            audioEngineFactory: { MockAudioEngine() }
        )
        var progresses: [Double] = []
        s.progressPublisher.sink { progresses.append($0) }.store(in: &cancellables)
        s.seek(to: 0.5) // strategy is .idle
        XCTAssertEqual(progresses, [0])
    }

    func testMockBuilderReturnsThreeChunks() {
        let s = ComposedStrategy.mock()
        XCTAssertEqual(s.chunks.count, 3)
        XCTAssertEqual(s.chunks.first?.function, .intro)
        XCTAssertEqual(s.chunks.last?.function, .closing)
    }

    func testMockBuilderAcceptsCustomChunks() {
        let custom = [chunk("only", 0, 5)]
        let s = ComposedStrategy.mock(chunks: custom)
        XCTAssertEqual(s.chunks.count, 1)
        XCTAssertEqual(s.chunks.first?.id, "only")
    }

    func testNowPlayingTitleStoredOnInit() {
        let s = ComposedStrategy(
            chunks: [chunk("a", 0, 10)],
            title: "Evening Calm",
            audioEngineFactory: { MockAudioEngine() }
        )
        XCTAssertEqual(s.nowPlayingTitle, "Evening Calm")
    }
}
