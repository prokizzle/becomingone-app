
import {
  claimReflectionNavigation,
  resetReflectionNavigation,
  releaseReflectionNavigation,
} from './reflectionGuard';

// The module-level `reflectionNavigationInFlight` flag persists between
// tests — reset it before each case.
beforeEach(() => {
  releaseReflectionNavigation();
});

describe('claimReflectionNavigation', () => {
  it('returns true on first claim', () => {
    expect(claimReflectionNavigation()).toBe(true);
  });

  it('returns false on second claim while first is in flight', () => {
    claimReflectionNavigation();
    expect(claimReflectionNavigation()).toBe(false);
  });

  it('returns false on third claim', () => {
    claimReflectionNavigation();
    claimReflectionNavigation();
    expect(claimReflectionNavigation()).toBe(false);
  });
});

describe('resetReflectionNavigation', () => {
  it('does nothing when pathname starts with /reflection/', () => {
    claimReflectionNavigation();
    resetReflectionNavigation('/reflection/lesson-1');
    // Still in flight — pathname IS /reflection/
    expect(claimReflectionNavigation()).toBe(false);
  });

  it('resets flag when pathname does NOT start with /reflection/', () => {
    claimReflectionNavigation();
    resetReflectionNavigation('/player/some-id');
    expect(claimReflectionNavigation()).toBe(true);
  });

  it('resets flag when pathname is / (root)', () => {
    claimReflectionNavigation();
    resetReflectionNavigation('/');
    expect(claimReflectionNavigation()).toBe(true);
  });

  it('resets flag when pathname is empty string', () => {
    claimReflectionNavigation();
    resetReflectionNavigation('');
    expect(claimReflectionNavigation()).toBe(true);
  });

  it('does reset when pathname is /reflection (no trailing slash)/ with no lessonId', () => {
    claimReflectionNavigation();
    resetReflectionNavigation('/reflection/');
    // startsWith('/reflection/') is true
    expect(claimReflectionNavigation()).toBe(false);
  });

  it('does reset when pathname is /reflection (no trailing slash)', () => {
    claimReflectionNavigation();
    resetReflectionNavigation('/reflection');
    // startsWith('/reflection/') is false — "/reflection" !== "/reflection/"
    expect(claimReflectionNavigation()).toBe(true);
  });

  it('idempotent reset on non-reflection path does not toggle flag', () => {
    claimReflectionNavigation();
    resetReflectionNavigation('/player/1');
    resetReflectionNavigation('/library');
    expect(claimReflectionNavigation()).toBe(true);
  });
});

describe('releaseReflectionNavigation', () => {
  it('releases in-flight claim', () => {
    claimReflectionNavigation();
    releaseReflectionNavigation();
    expect(claimReflectionNavigation()).toBe(true);
  });

  it('is idempotent — calling release with no claim is safe', () => {
    releaseReflectionNavigation();
    releaseReflectionNavigation();
    expect(claimReflectionNavigation()).toBe(true);
  });

  it('release then claim then claim returns false (re-arms correctly)', () => {
    claimReflectionNavigation();
    releaseReflectionNavigation();
    claimReflectionNavigation();
    expect(claimReflectionNavigation()).toBe(false);
  });
});

describe('full navigation lifecycle', () => {
  it('claim → navigate to reflection → land → leave reflection → can claim again', () => {
    // Session finishes, claim navigation
    expect(claimReflectionNavigation()).toBe(true);
    // Duplicate finish events blocked
    expect(claimReflectionNavigation()).toBe(false);

    // Navigator pushes /reflection/lesson-1 — reset sees /reflection/ path,
    // does NOT release the claim yet (we're still on the reflection screen)
    resetReflectionNavigation('/reflection/lesson-1');
    expect(claimReflectionNavigation()).toBe(false);

    // User dismisses reflection, navigates to /library
    // Reset sees pathname NOT starting with /reflection/ → releases claim
    resetReflectionNavigation('/library');
    expect(claimReflectionNavigation()).toBe(true);
  });

  it('handles failed navigation: claim → release → can claim again', () => {
    expect(claimReflectionNavigation()).toBe(true);
    // router.push fails before pathname changes — release manually
    releaseReflectionNavigation();
    expect(claimReflectionNavigation()).toBe(true);
  });
});
