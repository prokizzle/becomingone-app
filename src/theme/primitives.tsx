// Barrel for the visual primitives.
//
// Every primitive now lives in its own file under `./primitives/`. This
// re-exports them so call sites that import from '../theme/primitives'
// keep working without churn.

export { INTER_FACE } from './interFace';

export { Cover } from './primitives/Cover';
export { Eyebrow } from './primitives/Eyebrow';
export { Serif } from './primitives/Serif';
export { Sans } from './primitives/Sans';
export { Dots } from './primitives/Dots';
export { SkipRow } from './primitives/SkipRow';
export { PrimaryButton } from './primitives/PrimaryButton';
export { OutlineButton } from './primitives/OutlineButton';
export { Chip } from './primitives/Chip';
export { NavBtn } from './primitives/NavBtn';
export { ProgressBar } from './primitives/ProgressBar';
export { MiniPlayer } from './primitives/MiniPlayer';
export { Screen } from './primitives/Screen';

// Platform-forked GlassButton already lives in its own file pair
// (GlassButton.ios.tsx + GlassButton.tsx).
export { GlassButton } from './GlassButton';
export type { GlassButtonProps } from './GlassButton';
