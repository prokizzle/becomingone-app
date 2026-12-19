// PlaybackManager — module-level singleton that owns the SDK lifecycle.
//
// Before this file existed, the Player route owned `prepare()` /
// subscriptions via the usePlayback hook, and the route's cleanup tore
// down the SDK on dismiss. Audio died when the user closed the player.
//
// Lifting the SDK out of the React tree means audio survives navigation:
// the Player route just *binds* to whatever the manager is currently
// playing, the Library MiniPlayer can pause without reopening the
// player, and the Home Continue row is a re-bind point, not a re-mount.

import * as Sentry from '@sentry/react-native';
import * as Crypto from 'expo-crypto';
import {
  MeditationAudio,
  type ChunkSpec,
  type SessionMetadata,
} from '@feelingmindful/meditation-audio';
import { usePlaybackStore, type NowPlayingSnapshot, type PlaybackState } from './store';
import { playbackLog } from './log';
import { redactUrl } from './resolveChunkUrl';

const DEFAULT_AMBIENT_VOLUME = 0.3;

function clamp01(value: number): number {
  if (Number.isNaN(value)) return 0;
  return Math.max(0, Math.min(1, value));
}

interface LoadArgs {
  lessonId: string;
  // The route passes a snapshot WITHOUT a clientSessionId — the manager
  // mints a stable one here at load so every loaded session is idempotent
  // and the caller stays unchanged.
  snapshot: Omit<NowPlayingSnapshot, 'clientSessionId'>;
  chunks: readonly ChunkSpec[];
  targetDurationMs: number;
  metadata: SessionMetadata;
}

// Throttle lastProgress writes — the SDK fires progress at ~10Hz; we only
// need to persist a value the user can resume from.
const LAST_PROGRESS_WRITE_MS = 5000;
const SEEK_PROGRESS_SETTLE_MS = 750;

class PlaybackManager {
  private currentLessonId: string | null = null;
  private listenersAttached = false;
  private ambientUrl: string | null = null;
  private ambientOn = false;
  private ambientToggleInFlight = false;
  private ambientGeneration = 0;
  private stopInFlight = false;
  private ambientStopRequested = false;
  private lastProgressWriteAt = 0;
  private isPrepared = false;
  private loadGeneration = 0;
  private pendingSeekFraction: number | null = null;
  private pendingSeekUntil = 0;
  private finishedListeners = new Set<(lessonId: string | null) => void>();

  private attachListeners(): void {
    if (this.listenersAttached) return;
    this.listenersAttached = true;
    MeditationAudio.addStateListener(({ state }) => {
      const next = state as PlaybackState;
      playbackLog(next === 'failed' ? 'error' : 'info', `state → ${next}`, {
        lessonId: this.currentLessonId,
      });
      usePlaybackStore.setState({
        playbackState: next,
        isPlaying: next === 'playing',
      });
    });
    MeditationAudio.addProgressListener(({ fraction }) => {
      const clamped = clamp01(fraction);
      const now = Date.now();
      if (this.pendingSeekFraction != null) {
        const seekSettled = Math.abs(clamped - this.pendingSeekFraction) < 0.01;
        const seekExpired = now >= this.pendingSeekUntil;
        if (!seekSettled && !seekExpired) return;
        this.pendingSeekFraction = null;
        this.pendingSeekUntil = 0;
      }
      usePlaybackStore.setState({ progress: clamped });
      // Throttled persist write so the Continue row can resume after
      // a relaunch. Persist middleware flushes only the partialize
      // slots, so this hits AsyncStorage once per write — not once
      // per progress tick.
      if (now - this.lastProgressWriteAt > LAST_PROGRESS_WRITE_MS) {
        this.lastProgressWriteAt = now;
        const lessonId = this.currentLessonId;
        usePlaybackStore.setState((s) => ({
          lastProgress: clamped,
          lastProgressByLesson: lessonId
            ? { ...s.lastProgressByLesson, [lessonId]: clamped }
            : s.lastProgressByLesson,
        }));
      }
    });
    MeditationAudio.addFinishedListener(() => {
      const finishedLessonId = this.currentLessonId;
      playbackLog('info', 'finished', { lessonId: finishedLessonId });
      // Natural completion → wipe the persisted resume position for the
      // finished lesson so the Continue row offers a fresh start.
      // OTHER lessons' entries are untouched.
      usePlaybackStore.setState((s) => {
        const next = { ...s.lastProgressByLesson };
        if (finishedLessonId) delete next[finishedLessonId];
        return { lastProgress: 0, lastProgressByLesson: next };
      });
      this.finishedListeners.forEach((cb) => {
        try {
          cb(finishedLessonId);
        } catch {
          // Listener errors must not stop other subscribers from firing.
        }
      });
    });
  }

  private async ensureStoreHydrated(): Promise<void> {
    if (usePlaybackStore.getState().hasHydrated) return;
    // Subscribe to the hydration callback if the persist middleware
    // hasn't fired it yet. Once `hasHydrated` flips, resolve.
    await new Promise<void>((resolve) => {
      const unsub = usePlaybackStore.subscribe((state, prev) => {
        if (state.hasHydrated && !prev.hasHydrated) {
          unsub();
          resolve();
        }
      });
      // Race-safety: if hydration finished between our initial check
      // and the subscribe call, resolve immediately.
      if (usePlaybackStore.getState().hasHydrated) {
        unsub();
        resolve();
      }
    });
  }

  async loadSession(args: LoadArgs): Promise<void> {
    this.attachListeners();
    playbackLog('info', 'loadSession', {
      lessonId: args.lessonId,
      chunkCount: args.chunks.length,
      targetDurationMs: args.targetDurationMs,
      currentLessonId: this.currentLessonId,
    });

    // Wait for the persist middleware to finish reading AsyncStorage.
    // Without this, a cold-launch tap on the Continue row reads the
    // default `lastProgress: 0` instead of the persisted resume value
    // and the SDK silently starts from chunk 1 — the user never
    // resumes mid-session.
    await this.ensureStoreHydrated();

    // Capture the resume position from the per-lesson map. Lesson A's
    // progress survives even when the user switches to B and back —
    // the entry for B doesn't touch A's saved position. The top-level
    // lastProgress mirrors the current session's entry for the
    // surfaces that read it (MiniPlayer / Continue / Home).
    const store = usePlaybackStore.getState();
    const persistedLastProgress = store.lastProgressByLesson[args.lessonId] ?? 0;
    const shouldResume = persistedLastProgress > 0;
    const resumeProgress = shouldResume ? persistedLastProgress : 0;

    // Always refresh the snapshot so cross-screen surfaces show the latest
    // title / meta even when the audio engine is already loaded. Mint a stable
    // clientSessionId ONLY for a genuinely new session (different lesson, or a
    // fresh start after stop/finish) so meditation_sessions has one idempotency
    // key per session; a same-lesson re-bind (Player remount mid-session)
    // preserves the existing id so a re-fired finish can't double-count.
    // Reuse the id ONLY for a same-lesson re-bind of a still-active session.
    // `currentLessonId` is NOT cleared on natural finish, so without the
    // 'finished' check a replay of the just-finished lesson would reuse the old
    // id and recordSession's upsert would drop it as a duplicate (losing a real
    // session). A finished prior session ⇒ mint a fresh id.
    const sameLessonActive =
      this.currentLessonId === args.lessonId && store.playbackState !== 'finished';
    const existingId = sameLessonActive ? store.nowPlaying?.clientSessionId : undefined;
    const clientSessionId = existingId && existingId.length > 0 ? existingId : Crypto.randomUUID();
    usePlaybackStore.setState({
      nowPlaying: { ...args.snapshot, clientSessionId },
    });

    if (this.currentLessonId === args.lessonId) return;
    const loadGeneration = this.loadGeneration + 1;
    this.loadGeneration = loadGeneration;

    if (this.currentLessonId) {
      await MeditationAudio.stop().catch(() => {});
      // Stop ambient playback for the outgoing lesson only. Do not
      // clearAvailability here — expo-router reuses this Player route
      // when switching lessons, so setAmbientUrl is not guaranteed to
      // run again unless the player effects key off `id`. Clearing
      // availability races with that republication and leaves the
      // toggle hidden for the rest of the session.
      await this.stopAmbientLayer();
    }
    this.currentLessonId = args.lessonId;
    this.isPrepared = false;
    this.pendingSeekFraction = null;
    this.pendingSeekUntil = 0;
    // Fresh lesson starts at zero; same lesson after relaunch preserves
    // its resume point, including if prepare fails.
    usePlaybackStore.setState({
      progress: resumeProgress,
      lastProgress: resumeProgress,
      playbackState: 'loading',
    });
    this.lastProgressWriteAt = 0;

    try {
      playbackLog('info', 'prepare:start', {
        lessonId: args.lessonId,
        shouldResume,
        resumeProgress,
      });
      await MeditationAudio.prepare(
        [...args.chunks],
        args.targetDurationMs,
        args.metadata,
      );
      if (this.loadGeneration !== loadGeneration || this.currentLessonId !== args.lessonId) return;
      this.isPrepared = true;
      playbackLog('info', 'prepare:ok', { lessonId: args.lessonId });
      if (shouldResume) {
        this.seek(persistedLastProgress);
      }
    } catch (err) {
      playbackLog('error', 'prepare:FAILED', {
        lessonId: args.lessonId,
        error: err instanceof Error ? err.message : String(err),
      });
      if (this.loadGeneration !== loadGeneration) return;
      // A newer loadSession may have started between the prepare()
      // rejection and this catch block. Only clean up state if our
      // lessonId is still the active one; otherwise the cleanup
      // (stopAmbientLayer, setState) would clobber the concurrent
      // session's audio / store state.
      if (this.currentLessonId !== args.lessonId) return;
      // Surface the failure to Sentry — every silent catch here was
      // making playback errors invisible in production.
      Sentry.captureException(err, {
        tags: { area: 'playback', stage: 'prepare' },
        extra: {
          lessonId: args.lessonId,
          chunkCount: args.chunks.length,
          targetDurationMs: args.targetDurationMs,
          firstChunkUrl: args.chunks[0] && redactUrl(args.chunks[0].url),
        },
      });
      this.currentLessonId = null;
      // Stop the ambient player for the dead session, but keep the URL
      // + isAvailable flag intact — those are set independently via
      // setAmbientUrl() and shouldn't be wiped by a transient lesson
      // load failure (next attempt should find the rain toggle still
      // configured).
      await this.stopAmbientLayer();
      usePlaybackStore.setState({
        playbackState: 'failed',
        isPlaying: false,
        ambientOn: false,
      });
    }
  }

  async play(): Promise<void> {
    try {
      await MeditationAudio.play();
    } catch {
      // SDK reports the failure via its state listener.
    }
  }

  pause(): void {
    MeditationAudio.pause();
  }

  async stop(): Promise<void> {
    this.stopInFlight = true;
    this.ambientStopRequested = true;
    const stoppedLessonId = this.currentLessonId;
    await MeditationAudio.stop().catch(() => {});
    await this.stopAmbientLayer({ clearAvailability: true });
    this.currentLessonId = null;
    this.stopInFlight = false;
    this.isPrepared = false;
    this.pendingSeekFraction = null;
    this.pendingSeekUntil = 0;
    this.lastProgressWriteAt = 0;
    // Reset session state. nowPlaying intentionally stays so the
    // Continue row + MiniPlayer keep offering a re-enter point — stop
    // is "end this session" not "forget this lesson". Clear the resume
    // entry for the stopped lesson only; other lessons keep theirs.
    usePlaybackStore.setState((s) => {
      const next = { ...s.lastProgressByLesson };
      if (stoppedLessonId) delete next[stoppedLessonId];
      return {
        playbackState: 'idle',
        isPlaying: false,
        progress: 0,
        lastProgress: 0,
        lastProgressByLesson: next,
        ambientOn: false,
      };
    });
  }

  async toggle(): Promise<void> {
    const state = usePlaybackStore.getState().playbackState;
    if (state === 'playing') this.pause();
    else await this.play();
  }

  /**
   * Seek to a fraction (0..1) of the full composed session. Bridges to
   * ComposedStrategy.seek(to:) which handles cross-chunk resolution.
   * No-op when the engine is idle. Optimistically writes the fraction
   * into the store so the scrubber doesn't snap back while waiting for
   * the next progress event.
   */
  seek(fraction: number): void {
    if (!this.currentLessonId || !this.isPrepared) return;
    const clamped = clamp01(fraction);
    const now = Date.now();
    const lessonId = this.currentLessonId;
    this.pendingSeekFraction = clamped;
    this.pendingSeekUntil = now + SEEK_PROGRESS_SETTLE_MS;
    // Mirror into both `lastProgress` (current session) and the
    // per-lesson map so a relaunch or lesson switch resumes from the
    // post-seek position, not the pre-seek one.
    usePlaybackStore.setState((s) => ({
      progress: clamped,
      lastProgress: clamped,
      lastProgressByLesson: { ...s.lastProgressByLesson, [lessonId]: clamped },
    }));
    this.lastProgressWriteAt = now;
    MeditationAudio.seek(clamped);
  }

  // ── ambient layer ───────────────────────────────────────────────────

  setAmbientUrl(url: string | null): void {
    if (url !== this.ambientUrl) {
      this.ambientGeneration += 1;
      this.ambientUrl = url;
      if (this.ambientOn || this.ambientToggleInFlight) {
        void this.stopAmbientLayer();
      }
    }
    // Always flush so a new lesson with the same ambient asset still updates UI.
    usePlaybackStore.setState({
      ambientAvailable: Boolean(url),
      ambientOn: this.ambientOn,
    });
  }

  async ambientToggle(volume: number = DEFAULT_AMBIENT_VOLUME): Promise<void> {
    const ambientUrl = this.ambientUrl;
    if (!ambientUrl) return;
    if (this.stopInFlight) return;
    if (this.ambientToggleInFlight) return;
    const ambientGeneration = this.ambientGeneration;
    this.ambientToggleInFlight = true;
    this.ambientStopRequested = false;

    try {
      if (this.ambientOn) {
        await MeditationAudio.stopAmbient().catch(() => {});
        this.ambientOn = false;
      } else {
        try {
          await MeditationAudio.startAmbient(ambientUrl, volume);
          if (
            this.stopInFlight ||
            this.ambientStopRequested ||
            this.ambientUrl !== ambientUrl ||
            this.ambientGeneration !== ambientGeneration
          ) {
            await MeditationAudio.stopAmbient().catch(() => {});
            this.ambientOn = false;
          } else {
            this.ambientOn = true;
          }
        } catch {
          this.ambientOn = false;
        }
      }
    } finally {
      this.ambientToggleInFlight = false;
      usePlaybackStore.setState({ ambientOn: this.ambientOn });
    }
  }

  setAmbientVolume(volume: number): void {
    MeditationAudio.setAmbientVolume(clamp01(volume));
  }

  private async stopAmbientLayer(options: { clearAvailability?: boolean } = {}): Promise<void> {
    this.ambientGeneration += 1;
    const shouldStopAmbient = this.ambientOn || this.ambientToggleInFlight;
    this.ambientOn = false;
    if (options.clearAvailability) {
      this.ambientUrl = null;
      usePlaybackStore.setState({ ambientOn: false, ambientAvailable: false });
    } else {
      usePlaybackStore.setState({ ambientOn: false });
    }
    if (shouldStopAmbient) {
      await MeditationAudio.stopAmbient().catch(() => {});
    }
  }

  // ── HealthKit ───────────────────────────────────────────────────────

  /**
   * Asks the user (once per install) to grant HealthKit write access
   * for HKMindfulSession samples. Subsequent calls return the cached
   * status. SDK auto-writes a sample on natural finish when access is
   * granted + the session metadata's `writeHealthKit` flag is true
   * (default).
   */
  async requestHealthKitAuthorization(): Promise<boolean> {
    try {
      return await MeditationAudio.requestHealthKitAuthorization();
    } catch {
      return false;
    }
  }

  // ── observers ───────────────────────────────────────────────────────

  get currentLesson(): string | null {
    return this.currentLessonId;
  }

  addFinishedListener(cb: (lessonId: string | null) => void): () => void {
    this.finishedListeners.add(cb);
    return () => {
      this.finishedListeners.delete(cb);
    };
  }
}

export const playbackManager = new PlaybackManager();
