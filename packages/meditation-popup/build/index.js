import { requireNativeModule } from 'expo-modules-core';
const native = requireNativeModule('MeditationPopup');
function wrap(sub) {
    return { remove: () => sub.remove() };
}
export const MeditationPopup = {
    mount: (props) => native.mount(props.barComponent, props.popupComponent),
    dismiss: native.dismiss.bind(native),
    open: native.open.bind(native),
    close: native.close.bind(native),
    setProgress: native.setProgress.bind(native),
    addStateListener: (cb) => wrap(native.addListener('state', cb)),
};
//# sourceMappingURL=index.js.map