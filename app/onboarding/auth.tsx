import { router } from 'expo-router';
import { Auth } from '../../src/screens/onboarding/Auth';

export default function AuthRoute() {
  // Auth is a placeholder for the spike — all four CTAs route into the tabs.
  // Real sign-in lands when SharedAuth gets an Expo Modules wrapper.
  const enterApp = () => router.replace('/(tabs)');

  return (
    <Auth
      onApple={enterApp}
      onEmail={enterApp}
      onExplore={enterApp}
      onBack={() => router.back()}
    />
  );
}
