import { requireNativeModule, NativeModule, EventSubscription } from 'expo-modules-core';
import type { PopupMountProps, PopupStateHandler, Subscription } from './types';

declare class MeditationPopupNative extends NativeModule<{
  state: PopupStateHandler;
}> {
  mount(barComponent: string, popupComponent: string): Promise<void>;
  dismiss(): void;
  open(): void;
  close(): void;
  setProgress(fraction: number): void;
}

const native = requireNativeModule<MeditationPopupNative>('MeditationPopup');

function wrap(sub: EventSubscription): Subscription {
  return { remove: () => sub.remove() };
}

export const MeditationPopup = {
  mount: (props: PopupMountProps) => native.mount(props.barComponent, props.popupComponent),
  dismiss: native.dismiss.bind(native),
  open: native.open.bind(native),
  close: native.close.bind(native),
  setProgress: native.setProgress.bind(native),
  addStateListener: (cb: PopupStateHandler): Subscription => wrap(native.addListener('state', cb)),
};

export type { PopupMountProps, PopupStateHandler, Subscription };
