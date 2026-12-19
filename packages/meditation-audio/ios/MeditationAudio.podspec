Pod::Spec.new do |s|
  s.name           = 'MeditationAudio'
  s.version        = '1.0.0'
  s.summary        = 'Chunk-based meditation audio playback with an ambient layer, an encrypted cache and mindful minutes'
  s.description    = 'Expo native module: chunk-based meditation audio playback with an ambient layer, an encrypted cache and mindful minutes.'
  s.author         = 'Nick Prokesch'
  s.homepage       = 'https://docs.expo.dev/modules/'
  s.platforms      = { :ios => '17.0' }
  s.swift_version  = '5.0'
  s.source         = { git: '' }
  s.static_framework = true

  s.dependency 'ExpoModulesCore'
  s.frameworks = 'HealthKit'

  # Swift/Objective-C compatibility
  s.pod_target_xcconfig = {
    'DEFINES_MODULE' => 'YES',
  }

  s.source_files = "**/*.{h,m,mm,swift,hpp,cpp}"
end
