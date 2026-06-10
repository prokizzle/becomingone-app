import ProjectDescription

let project = Project(
    name: "MeditationAudioKit",
    targets: [
        .target(
            name: "MeditationAudioKit",
            destinations: .iOS,
            product: .framework,
            bundleId: "com.feelingmindful.meditationaudio.kit",
            deploymentTargets: .iOS("16.0"),
            infoPlist: .default,
            sources: [
                "ios/AmbientPlayer.swift",
                "ios/AudioEngine.swift",
                "ios/AudioEngine+Mock.swift",
                "ios/AudioEngine+Protocol.swift",
                "ios/Chunk.swift",
                "ios/ComposedStrategy.swift",
                "ios/ComposedStrategy+Support.swift",
                "ios/EncryptedAudioCache.swift",
                "ios/HealthKitWriter.swift",
                "ios/MeditationAudioWireFormat.swift",
                "ios/PlaybackStrategy.swift",
            ],
            dependencies: [
                .sdk(name: "AVFoundation", type: .framework),
                .sdk(name: "MediaPlayer", type: .framework),
                .sdk(name: "HealthKit", type: .framework),
            ],
            settings: .settings(
                base: [
                    "SWIFT_VERSION": "5.9",
                    "ENABLE_TESTABILITY": "YES",
                    "GENERATE_INFOPLIST_FILE": "YES",
                ]
            )
        ),
        .target(
            name: "MeditationAudioKitTests",
            destinations: .iOS,
            product: .unitTests,
            bundleId: "com.feelingmindful.meditationaudio.kit.tests",
            deploymentTargets: .iOS("16.0"),
            infoPlist: .default,
            sources: ["Tests/**"],
            dependencies: [
                .target(name: "MeditationAudioKit"),
            ],
            settings: .settings(
                base: [
                    "SWIFT_VERSION": "5.9",
                    "GENERATE_INFOPLIST_FILE": "YES",
                ]
            )
        ),
    ]
)
