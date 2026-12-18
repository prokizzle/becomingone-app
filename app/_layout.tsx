import * as Sentry from '@sentry/react-native';
import { useFonts } from 'expo-font';
import { DefaultTheme, Stack, ThemeProvider, router, usePathname } from 'expo-router';
import * as SplashScreen from 'expo-splash-screen';
import { useEffect, useRef } from 'react';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import 'react-native-reanimated';

import { BO } from '../src/theme/tokens';
import { ensureAnonymousAuth, PlayedLessonIdsProvider } from '../src/firebase';
import { playbackManager } from '../src/playback/manager';
import { claimReflectionNavigation, resetReflectionNavigation } from '../src/navigation/reflectionGuard';
import { USE_SUPABASE } from '../src/supabase/config';
import { recordSession } from '../src/supabase/reflections';
import { usePlaybackStore } from '../src/playback/store';

const SENTRY_DSN = process.env.EXPO_PUBLIC_SENTRY_DSN;

Sentry.init({
  dsn: SENTRY_DSN,
  // Full tracing sample rate during initial rollout — reduce once baseline is established.
  tracesSampleRate: 1,
  // Replay only on error sessions so we can see what led to a crash.
  _experiments: {
    replaysSessionSampleRate: 0,
    replaysOnErrorSampleRate: 1,
  },
  // Disable in local dev and in builds without a DSN.
  enabled: !__DEV__ && Boolean(SENTRY_DSN),
});

// One-shot wiring check — confirms the SDK actually reached Sentry. The
// breadcrumb tagged with the build number makes it obvious in the UI which
// install fired it. Remove once we see events landing reliably.
Sentry.captureMessage('app-launch', {
  level: 'info',
  tags: { area: 'startup' },
});

export {
  // Catch any errors thrown by the Layout component.
  ErrorBoundary,
} from 'expo-router';

export const unstable_settings = {
  initialRouteName: 'onboarding',
};

// Swallow rejections — preventAutoHideAsync rejects on a second call during
// Fast Refresh, which would otherwise surface as an unhandled promise warning.
SplashScreen.preventAutoHideAsync().catch(() => {});

// Force the warm earth theme on top of expo-router's defaults so the
// background stays cream instead of flashing to white between screens.
const WarmTheme = {
  ...DefaultTheme,
  colors: {
    ...DefaultTheme.colors,
    background: BO.bg,
    card: BO.surface,
    text: BO.text,
    primary: BO.primary,
    border: BO.line,
  },
};

function RootLayout() {
  const pathname = usePathname();
  const pathnameRef = useRef(pathname);
  const [loaded, error] = useFonts({
    Lora: require('../assets/fonts/Lora-Regular.ttf'),
    LoraItalic: require('../assets/fonts/Lora-Italic.ttf'),
    Inter: require('../assets/fonts/Inter-Regular.otf'),
    'Inter-Medium': require('../assets/fonts/Inter-Medium.otf'),
    'Inter-SemiBold': require('../assets/fonts/Inter-SemiBold.otf'),
    'Inter-Bold': require('../assets/fonts/Inter-Bold.otf'),
  });

  useEffect(() => {
    if (error) throw error;
  }, [error]);

  useEffect(() => {
    if (loaded) {
      SplashScreen.hideAsync();
    }
  }, [loaded]);

  useEffect(() => {
    pathnameRef.current = pathname;
    resetReflectionNavigation(pathname);
  }, [pathname]);

  // Anonymous sign-in on first launch. Awaited only by reads that need a
  // uid — UI does not block on it so the cream background paints immediately.
  useEffect(() => {
    ensureAnonymousAuth().catch(() => {
      // Surfaces as a signed-out state; Firestore reads will fail with
      // permission-denied and callers handle the error.
    });
  }, []);

  // Natural session completion → push Reflection. The manager lives
  // outside the route tree, so the listener is owned by the root layout
  // and survives every navigation. `popPlayer=true` tells the
  // Reflection route to dismiss both itself + the Player on close so
  // the user lands back on the screen they were browsing before they
  // started the session.
  useEffect(() => {
    return playbackManager.addFinishedListener((lessonId) => {
      // Record the completed session — independent of the reflection-nav
      // claim so it fires whether or not the reflection sheet opens. The
      // clientSessionId comes from the persisted snapshot (minted once at
      // load), so a re-fired finish callback collapses on the unique key.
      if (USE_SUPABASE && lessonId) {
        const snap = usePlaybackStore.getState().nowPlaying;
        // Skip a pre-v5 rehydrated session (clientSessionId backfilled to '')—
        // sending '' would collide distinct sessions on (user_id, '') and is
        // worse than dropping the at-most-one in-flight session per upgrade.
        if (snap && snap.lessonId === lessonId && snap.clientSessionId) {
          // Fire-and-forget; idempotent on (user_id, client_session_id).
          void recordSession({
            lessonId,
            durationSeconds: snap.totalSeconds,
            clientSessionId: snap.clientSessionId,
          }).catch((err) => {
            // Durable cross-modal signal — surface failures (repo convention:
            // no silent catches on durable writes, cf. manager.ts Sentry usage).
            Sentry.captureException(err, { tags: { area: 'supabase', stage: 'recordSession' } });
          });
        }
      }
      if (lessonId && claimReflectionNavigation()) {
        const shouldPopPlayer = pathnameRef.current.startsWith('/player/');
        router.push({
          pathname: '/reflection/[lessonId]',
          params: { lessonId, popPlayer: shouldPopPlayer ? 'true' : 'false' },
        });
      }
    });
  }, []);

  if (!loaded) {
    return null;
  }

  return (
    <Sentry.TouchEventBoundary>
      <SafeAreaProvider>
        <PlayedLessonIdsProvider>
        <ThemeProvider value={WarmTheme}>
          <Stack screenOptions={{ headerShown: false, contentStyle: { backgroundColor: BO.bg } }}>
            <Stack.Screen name="onboarding" />
            <Stack.Screen name="(tabs)" />
            <Stack.Screen name="course/[id]" />
            <Stack.Screen name="player/[id]" options={{ presentation: 'modal' }} />
            <Stack.Screen
              name="reflection/[lessonId]"
              options={{
                presentation: 'transparentModal',
                animation: 'fade',
                contentStyle: { backgroundColor: 'transparent' },
              }}
            />
            <Stack.Screen name="dialogue/[partId]" options={{ presentation: 'modal' }} />
            <Stack.Screen name="modal" options={{ presentation: 'modal' }} />
          </Stack>
        </ThemeProvider>
        </PlayedLessonIdsProvider>
      </SafeAreaProvider>
    </Sentry.TouchEventBoundary>
  );
}

export default Sentry.wrap(RootLayout);
