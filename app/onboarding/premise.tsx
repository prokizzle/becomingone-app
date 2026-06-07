import { router } from 'expo-router';
import { Premise } from '../../src/screens/onboarding/Premise';

export default function PremiseRoute() {
  return (
    <Premise
      onContinue={() => router.push('/onboarding/primer')}
      onSkip={() => router.push('/onboarding/intentions')}
    />
  );
}
