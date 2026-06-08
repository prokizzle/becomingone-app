// Map an Inter weight literal to the exact font face loaded by expo-font.
// Without this map, React Native ignores `fontWeight` for custom families.
export const INTER_FACE: Record<'400' | '500' | '600' | '700', string> = {
  '400': 'Inter',
  '500': 'Inter-Medium',
  '600': 'Inter-SemiBold',
  '700': 'Inter-Bold',
};
