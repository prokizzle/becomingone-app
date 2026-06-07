import type { PopupMountProps, PopupStateHandler, Subscription } from './types';
export declare const MeditationPopup: {
    mount: (props: PopupMountProps) => Promise<void>;
    dismiss: () => void;
    open: () => void;
    close: () => void;
    setProgress: (fraction: number) => void;
    addStateListener: (cb: PopupStateHandler) => Subscription;
};
export type { PopupMountProps, PopupStateHandler, Subscription };
//# sourceMappingURL=index.d.ts.map