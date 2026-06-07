import type { ChunkSpec, SessionMetadata, Subscription, ProgressHandler, StateHandler, FinishedHandler } from './types';
export declare const MeditationAudio: {
    prepare: any;
    play: any;
    pause: any;
    stop: any;
    seek: any;
    requestHealthKitAuthorization: any;
    startAmbient: any;
    stopAmbient: any;
    setAmbientVolume: any;
    addProgressListener: (cb: ProgressHandler) => Subscription;
    addStateListener: (cb: StateHandler) => Subscription;
    addFinishedListener: (cb: FinishedHandler) => Subscription;
};
export type { ChunkSpec, SessionMetadata, Subscription, ProgressHandler, StateHandler, FinishedHandler, };
//# sourceMappingURL=index.d.ts.map