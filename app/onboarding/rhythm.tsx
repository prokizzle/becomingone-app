import { router } from 'expo-router';
import { Rhythm } from '../../src/screens/onboarding/Rhythm';
import { useOnboardingStore } from '../../src/state/onboardingStore';

export default function RhythmRoute() {
  const rhythm = useOnboardingStore((s) => s.rhythm);
  const setRhythm = useOnboardingStore((s) => s.setRhythm);
  return (
    <Rhythm
      initialRhythm={rhythm}
      onContinue={(next) => {
        setRhythm(next);
        router.push('/onboarding/auth');
      }}
      onSkip={(next) => {
        // Persist current visible rhythm before leaving — back-nav-then-skip
        // should not revert to the prior store value.
        setRhythm(next);
        router.push('/onboarding/auth');
      }}
    />
  );
}
