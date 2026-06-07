import { router } from 'expo-router';
import { Intentions } from '../../src/screens/onboarding/Intentions';
import { useOnboardingStore } from '../../src/state/onboardingStore';

export default function IntentionsRoute() {
  const intentions = useOnboardingStore((s) => s.intentions);
  const intentionsTouched = useOnboardingStore((s) => s.intentionsTouched);
  const setIntentions = useOnboardingStore((s) => s.setIntentions);
  return (
    <Intentions
      initialSelected={intentions}
      hasBeenTouched={intentionsTouched}
      onContinue={(selected) => {
        setIntentions(selected);
        router.push('/onboarding/rhythm');
      }}
      onSkip={(selected) => {
        // Persist whatever the user had visible when they hit Skip —
        // back-nav-then-skip should not silently revert their selection.
        setIntentions(selected);
        router.push('/onboarding/rhythm');
      }}
    />
  );
}
