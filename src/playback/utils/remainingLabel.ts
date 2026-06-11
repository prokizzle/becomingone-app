// Returns "X:XX left" given fraction (0..1) + total seconds.

import { formatClock } from './formatClock';

export function remainingLabel(fraction: number, totalSeconds: number): string {
  const remaining = Number.isFinite(totalSeconds) && Number.isFinite(fraction)
    ? Math.max(0, totalSeconds - fraction * totalSeconds)
    : 0;
  return `${formatClock(remaining)} left`;
}
