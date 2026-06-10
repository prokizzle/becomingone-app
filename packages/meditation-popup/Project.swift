import ProjectDescription

let project = Project(
    name: "MeditationPopupKit",
    targets: [
        .target(
            name: "MeditationPopupKit",
            destinations: .iOS,
            product: .framework,
            bundleId: "com.feelingmindful.meditationpopup.kit",
            deploymentTargets: .iOS("16.0"),
            infoPlist: .default,
            sources: [
                "ios/PopupRootResolver.swift",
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
            name: "MeditationPopupKitTests",
            destinations: .iOS,
            product: .unitTests,
            bundleId: "com.feelingmindful.meditationpopup.kit.tests",
            deploymentTargets: .iOS("16.0"),
            infoPlist: .default,
            sources: ["Tests/**"],
            dependencies: [
                .target(name: "MeditationPopupKit"),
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
