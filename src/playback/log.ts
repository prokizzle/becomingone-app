// Playback debug logger — emits to console only in dev builds, plus a
// Sentry breadcrumb so production issue reports keep the trail.
//
// Sentry breadcrumbs were being duplicated against raw console.log
// calls at every catch site; this collapses both into one call so
// instrumentation can't drift.

import * as Sentry from '@sentry/react-native';

type Level = 'debug' | 'info' | 'error';

const SENTRY_LEVEL: Record<Level, 'debug' | 'info' | 'error'> = {
  debug: 'debug',
  info: 'info',
  error: 'error',
};

export function playbackLog(
  level: Level,
  message: string,
  data?: Record<string, unknown>,
): void {
  Sentry.addBreadcrumb({
    category: 'playback',
    message,
    level: SENTRY_LEVEL[level],
    data,
  });
  if (__DEV__) {
    const prefix = `[playback] ${message}`;
    if (level === 'error') console.error(prefix, data ?? '');
    else console.log(prefix, data ?? '');
  }
}
