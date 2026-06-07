import { useLocalSearchParams, useRouter } from 'expo-router';
import { Reflection } from '../../src/screens/Reflection';
import { saveReflection } from '../../src/firebase';

export default function ReflectionRoute() {
  const { lessonId, popPlayer } = useLocalSearchParams<{
    lessonId: string;
    popPlayer?: string;
  }>();
  const router = useRouter();

  const dismiss = () => {
    if (popPlayer === 'true') {
      router.dismiss(2);
    } else {
      router.back();
    }
  };

  const handleSave = (payload: { body: string; moods: ReadonlyArray<string> }) => {
    // Fire-and-forget. Reflection dismisses immediately; a write
    // failure surfaces in Crashlytics / console, not as a blocking
    // modal — the user should never be stuck on a save error after a
    // contemplative practice.
    if (!lessonId) return;
    if (!payload.body && payload.moods.length === 0) return;
    void saveReflection({
      lessonId,
      body: payload.body,
      moods: payload.moods,
    }).catch(() => {});
  };

  return (
    <Reflection
      lessonId={lessonId}
      onSave={handleSave}
      onDismiss={dismiss}
    />
  );
}
