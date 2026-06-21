import * as Sentry from '@sentry/react-native';
import { Alert } from 'react-native';
import { router } from 'expo-router';
import { Auth } from '../../src/screens/onboarding/Auth';
import { signInWithApple, signInWithGoogle } from '../../src/firebase/auth';

// Codes that mean "the user backed out" — benign, no report, no navigation.
const CANCEL_CODES = new Set([
  'ERR_REQUEST_CANCELED', // expo-apple-authentication
  'SIGN_IN_CANCELLED', // @react-native-google-signin
  '-5', // google-signin native cancel
  '1001', // apple native cancel
]);

export default function AuthRoute() {
  const enterApp = () => router.replace('/(tabs)');

  const handle =
    (signIn: () => Promise<unknown>, provider: string) => async () => {
      try {
        await signIn();
        enterApp();
      } catch (err) {
        const code = (err as { code?: string }).code;
        if (code && CANCEL_CODES.has(String(code))) return; // user backed out
        Sentry.captureException(err, { tags: { area: 'auth', provider } });
        // Tell the user — otherwise a failed sign-in silently leaves them here.
        Alert.alert('Sign-in failed', 'Something went wrong signing you in. Please try again.');
      }
    };

  return (
    <Auth
      onApple={handle(signInWithApple, 'apple')}
      onGoogle={handle(signInWithGoogle, 'google')}
      // "Explore first" keeps the anonymous session — no sign-in.
      onExplore={enterApp}
      onBack={() => router.back()}
    />
  );
}
