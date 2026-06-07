import { requireNativeModule, NativeModule, EventSubscription } from 'expo-modules-core';
import type {
  ChunkSpec,
  SessionMetadata,
  Subscription,
  ProgressHandler,
  StateHandler,
  FinishedHandler,
} from './types';

declare class MeditationAudioNative extends NativeModule<{
  progress: ProgressHandler;
  state: StateHandler;
  finished: FinishedHandler;
}> {
  prepare(chunks: ChunkSpec[], targetDurationMs: number, metadata: SessionMetadata): Promise<void>;
  play(): Promise<void>;
  pause(): void;
  stop(): Promise<void>;
  // Seek to a fraction (0..1) of the full composed session. No-op when
  // the engine is not in an interactable state (idle / error / etc.).
  seek(progress: number): void;
  // Requests HealthKit write access for HKMindfulSession samples.
  // Returns true when the user has granted (or previously granted)
  // access. Always returns false on platforms where HealthKit is not
  // available.
  requestHealthKitAuthorization(): Promise<boolean>;
  startAmbient(url: string, volume: number): Promise<void>;
  stopAmbient(): Promise<void>;
  setAmbientVolume(volume: number): void;
}

const native = requireNativeModule<MeditationAudioNative>('MeditationAudio');

function wrap(sub: EventSubscription): Subscription {
  return { remove: () => sub.remove() };
}

export const MeditationAudio = {
  prepare: native.prepare.bind(native),
  play: native.play.bind(native),
  pause: native.pause.bind(native),
  stop: native.stop.bind(native),
  seek: native.seek.bind(native),
  requestHealthKitAuthorization: native.requestHealthKitAuthorization.bind(native),
  startAmbient: native.startAmbient.bind(native),
  stopAmbient: native.stopAmbient.bind(native),
  setAmbientVolume: native.setAmbientVolume.bind(native),
  addProgressListener: (cb: ProgressHandler): Subscription =>
    wrap(native.addListener('progress', cb)),
  addStateListener: (cb: StateHandler): Subscription => wrap(native.addListener('state', cb)),
  addFinishedListener: (cb: FinishedHandler): Subscription =>
    wrap(native.addListener('finished', cb)),
};

export type {
  ChunkSpec,
  SessionMetadata,
  Subscription,
  ProgressHandler,
  StateHandler,
  FinishedHandler,
};
