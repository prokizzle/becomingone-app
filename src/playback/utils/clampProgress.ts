// Clamp an unknown value to a fraction in [0, 1].
// Anything non-numeric / NaN becomes 0.

export function clampProgress(value: unknown): number {
  if (typeof value !== 'number' || Number.isNaN(value)) return 0;
  return Math.max(0, Math.min(1, value));
}
