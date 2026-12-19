// Turns a stored `audioUrl` into a URL the native player can load.
//
// The catalog may store any of these:
//   (a) any absolute http(s) URL, such as a CDN file or a Firebase download URL: used as is
//   (b) a raw GCS URL in this app's own Storage bucket,
//       storage.googleapis.com/<bucket>/<path>: signed, because the bucket is private
//   (c) a bare Storage path, such as chunks/intro.mp3: signed
//
// The bucket name comes from the Firebase config files, through the Firebase SDK.

import { getDownloadURL, getStorageBucket } from '../firebase/storage';
import { USE_SUPABASE } from '../supabase/config';
import { playbackLog } from './log';

const GCS_ORIGIN = 'https://storage.googleapis.com/';
const ABSOLUTE_URL = /^https?:\/\//i;

// Redact a URL for safe logging — strips query string + fragment so a
// signed-download URL's access token never reaches device logs or any
// remote log collector. Returns just origin + path.
export function redactUrl(url: string): string {
  const stripped = url.split(/[?#]/, 1)[0] ?? '';
  return stripped || '[redacted]';
}

/** The path inside this app's bucket, or null when the URL points elsewhere. */
function ownBucketPath(url: string): string | null {
  const bucket = getStorageBucket();
  if (!bucket) return null;
  const prefix = `${GCS_ORIGIN}${bucket}/`;
  return url.startsWith(prefix) ? url.slice(prefix.length) : null;
}

async function sign(path: string): Promise<string> {
  try {
    const signed = await getDownloadURL(path);
    playbackLog('info', 'resolveChunkUrl: signed', { url: redactUrl(signed) });
    return signed;
  } catch (err) {
    // Ambient paths may not exist yet (e.g. ambient/rain-loop.mp3). The ambient
    // effect catches this and hides the toggle, so this is not always an error.
    playbackLog('info', 'resolveChunkUrl: sign FAILED (ok if ambient)', {
      path,
      error: err instanceof Error ? err.message : String(err),
    });
    throw err;
  }
}

export async function resolveChunkUrl(audioUrl: string): Promise<string> {
  if (!ABSOLUTE_URL.test(audioUrl)) return sign(audioUrl);

  // Supabase content stores ready-to-play URLs, so never sign via Firebase there.
  const path = USE_SUPABASE ? null : ownBucketPath(audioUrl);
  if (path !== null) return sign(path);

  playbackLog('info', 'resolveChunkUrl: passthrough', { url: redactUrl(audioUrl) });
  return audioUrl;
}
