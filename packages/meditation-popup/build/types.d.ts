export interface PopupMountProps {
    barComponent: string;
    popupComponent: string;
}
export interface Subscription {
    remove(): void;
}
export type PopupStateHandler = (e: {
    state: 'hidden' | 'closed' | 'open';
}) => void;
//# sourceMappingURL=types.d.ts.map