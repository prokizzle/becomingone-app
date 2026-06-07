import { router } from 'expo-router';
import { Primer } from '../../src/screens/onboarding/Primer';

export default function PrimerRoute() {
  return (
    <Primer
      onContinue={() => router.push('/onboarding/intentions')}
      onSkip={() => router.push('/onboarding/intentions')}
    />
  );
}
