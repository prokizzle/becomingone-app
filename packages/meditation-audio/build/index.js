import { requireNativeModule } from 'expo-modules-core';
const native = requireNativeModule('MeditationAudio');
function wrap(sub) {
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
    addProgressListener: (cb) => wrap(native.addListener('progress', cb)),
    addStateListener: (cb) => wrap(native.addListener('state', cb)),
    addFinishedListener: (cb) => wrap(native.addListener('finished', cb)),
};
//# sourceMappingURL=index.js.map