Pod::Spec.new do |s|
  s.name           = 'MeditationPopup'
  s.version        = '1.0.0'
  s.summary        = 'A mini-player bar and expandable sheet that host React Native components'
  s.description    = 'Expo native module: a mini-player bar and expandable sheet that host React Native components.'
  s.author         = 'Nick Prokesch'
  s.homepage       = 'https://docs.expo.dev/modules/'
  s.platforms      = { :ios => '17.0' }
  s.swift_version  = '5.0'
  s.source         = { git: '' }
  s.static_framework = true

  s.dependency 'ExpoModulesCore'
  s.dependency 'LNPopupController', '~> 2.10'
  s.dependency 'React-RCTAppDelegate'

  # Swift/Objective-C compatibility
  s.pod_target_xcconfig = {
    'DEFINES_MODULE' => 'YES',
  }

  s.source_files = "**/*.{h,m,mm,swift,hpp,cpp}"
end
