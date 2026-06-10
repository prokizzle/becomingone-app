import XCTest
@testable import MeditationAudioKit

final class ChunkTests: XCTestCase {

    func testCodableRoundTrip() throws {
        let chunk = Chunk(
            id: "intro-1",
            meditationId: "med-1",
            audioUrl: URL(string: "https://example.com/intro.mp3")!,
            duration: 60,
            themes: ["calm", "presence"],
            order: 0,
            function: .intro,
            subtypeId: "subtype-a"
        )
        let data = try JSONEncoder().encode(chunk)
        let decoded = try JSONDecoder().decode(Chunk.self, from: data)
        XCTAssertEqual(chunk, decoded)
    }

    func testChunkEquality() {
        let url = URL(string: "https://example.com/a.mp3")!
        let a = Chunk(id: "a", meditationId: nil, audioUrl: url, duration: 1, themes: [], order: 0, function: .body, subtypeId: nil)
        let b = Chunk(id: "a", meditationId: nil, audioUrl: url, duration: 1, themes: [], order: 0, function: .body, subtypeId: nil)
        let c = Chunk(id: "c", meditationId: nil, audioUrl: url, duration: 1, themes: [], order: 0, function: .body, subtypeId: nil)
        XCTAssertEqual(a, b)
        XCTAssertNotEqual(a, c)
    }

    func testChunkFunctionRawValues() {
        XCTAssertEqual(Chunk.ChunkFunction.intro.rawValue, "intro")
        XCTAssertEqual(Chunk.ChunkFunction.body.rawValue, "body")
        XCTAssertEqual(Chunk.ChunkFunction.rescue.rawValue, "rescue")
        XCTAssertEqual(Chunk.ChunkFunction.closing.rawValue, "closing")
    }

    func testChunkFunctionDecodesFromRawValue() throws {
        let json = "\"rescue\"".data(using: .utf8)!
        let decoded = try JSONDecoder().decode(Chunk.ChunkFunction.self, from: json)
        XCTAssertEqual(decoded, .rescue)
    }

    func testChunkSubtypeCodableRoundTrip() throws {
        let subtype = ChunkSubtype(
            id: "st-1",
            name: "Grounding",
            description: "Brief grounding reset",
            suggestedOrder: 2,
            category: .rescue
        )
        let data = try JSONEncoder().encode(subtype)
        let decoded = try JSONDecoder().decode(ChunkSubtype.self, from: data)
        XCTAssertEqual(subtype, decoded)
    }

    func testChunkSubtypeEquality() {
        let a = ChunkSubtype(id: "x", name: "n", description: "d", suggestedOrder: 1, category: .body)
        let b = ChunkSubtype(id: "x", name: "n", description: "d", suggestedOrder: 1, category: .body)
        let c = ChunkSubtype(id: "y", name: "n", description: "d", suggestedOrder: 1, category: .body)
        XCTAssertEqual(a, b)
        XCTAssertNotEqual(a, c)
    }
}
