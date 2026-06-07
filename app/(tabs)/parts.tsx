import { useRouter } from 'expo-router';
import { Parts } from '../../src/screens/Parts';

export default function PartsRoute() {
  const router = useRouter();
  return (
    <Parts
      onOpenPart={(partId) => router.push(`/dialogue/${partId}`)}
    />
  );
}
