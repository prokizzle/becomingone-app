import { useLocalSearchParams, useRouter } from 'expo-router';
import { Dialogue } from '../../src/screens/Dialogue';

export default function DialogueRoute() {
  const { partId } = useLocalSearchParams<{ partId: string }>();
  const router = useRouter();
  // Title lookup wires with the parts content layer.
  void partId;
  return <Dialogue onClose={() => router.back()} />;
}
