import { Stack } from 'expo-router';
import { BO } from '../../src/theme/tokens';

export default function OnboardingLayout() {
  return (
    <Stack
      screenOptions={{
        headerShown: false,
        contentStyle: { backgroundColor: BO.bg },
        animation: 'fade',
        animationDuration: 220,
      }}
    />
  );
}
