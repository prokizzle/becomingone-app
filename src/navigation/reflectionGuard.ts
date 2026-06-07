let reflectionNavigationInFlight = false;

export function claimReflectionNavigation(): boolean {
  if (reflectionNavigationInFlight) return false;
  reflectionNavigationInFlight = true;
  return true;
}

export function resetReflectionNavigation(pathname: string): void {
  if (!pathname.startsWith('/reflection/')) {
    reflectionNavigationInFlight = false;
  }
}

/**
 * Force-release the claim when a navigation attempt fails before the
 * pathname effect ever sees /reflection/. Without this, a failed
 * router.push leaves the flag stuck and every subsequent attempt is
 * blocked.
 */
export function releaseReflectionNavigation(): void {
  reflectionNavigationInFlight = false;
}
