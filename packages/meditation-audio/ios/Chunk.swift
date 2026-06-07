//
//  Chunk.swift
//  FeelingMindful
//
//  Audio chunk entity for composable meditation content.
//

import Foundation

// MARK: - Chunk

/// Represents an audio segment used to compose dynamic meditations.
///
/// Chunks are building blocks for creating personalized meditation
/// experiences. They can be combined based on user preferences,
/// time constraints, and thematic goals.
struct Chunk: Identifiable, Equatable, Codable {

    // MARK: - Properties

    /// Unique identifier for the chunk.
    let id: String

    /// Identifier of the meditation this chunk belongs to, if any.
    let meditationId: String?

    /// URL to the audio file for this chunk.
    let audioUrl: URL

    /// Duration of the audio in seconds.
    let duration: Double

    /// Thematic tags for categorization and selection.
    let themes: [String]

    /// Position in the playback sequence when composing meditations.
    let order: Int

    /// The structural function of this chunk in a meditation.
    let function: ChunkFunction

    /// Identifier of the chunk subtype for more specific categorization.
    let subtypeId: String?

    // MARK: - Chunk Function

    /// Defines the structural role of a chunk within a meditation.
    enum ChunkFunction: String, Codable {
        /// Opening segment that sets intention and prepares the listener.
        case intro
        /// Main content segment containing the core practice.
        case body
        /// Short grounding reset that brings the listener back to the body.
        /// Not tied to a specific meditation — reusable across any session.
        case rescue
        /// Closing segment that brings the practice to a gentle end.
        case closing
    }
}

// MARK: - Chunk Subtype

/// Describes a specific category of chunk within a function type.
///
/// Subtypes allow for more granular organization of chunks, enabling
/// the system to select appropriate content for specific needs
/// within each structural function.
struct ChunkSubtype: Identifiable, Equatable, Codable {

    // MARK: - Properties

    /// Unique identifier for the subtype.
    let id: String

    /// Display name of the subtype.
    let name: String

    /// Detailed description of what this subtype represents.
    let description: String

    /// Recommended position when composing meditations.
    let suggestedOrder: Int

    /// The function category this subtype belongs to.
    let category: Chunk.ChunkFunction
}
