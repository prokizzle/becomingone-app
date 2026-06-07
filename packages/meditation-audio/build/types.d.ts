export interface ChunkSpec {
    id: string;
    url: string;
    durationMs: number;
    function: 'intro' | 'body' | 'rescue' | 'closing';
}
export interface SessionMetadata {
    title: string;
    artist: string;
    writeHealthKit?: boolean;
}
export interface Subscription {
    remove(): void;
}
export type ProgressHandler = (e: {
    fraction: number;
}) => void;
export type StateHandler = (e: {
    state: 'idle' | 'loading' | 'ready' | 'playing' | 'paused' | 'finished' | 'failed';
    message?: string;
}) => void;
export type FinishedHandler = (e: Record<string, never>) => void;
//# sourceMappingURL=types.d.ts.map