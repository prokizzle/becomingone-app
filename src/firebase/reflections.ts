// User reflections — post-session journal entries.
//
// Stored under `users/{uid}/reflections/{auto-id}` to match the
// per-user, uid-scoped pattern the iOS / Android apps use. Firestore
// security rules already allow authenticated reads + writes on
// `users/{uid}/**` for the matching uid.

import firestore, { type FirebaseFirestoreTypes } from '@react-native-firebase/firestore';
import { ensureAnonymousAuth } from './auth';

export interface ReflectionRecord {
  id: string;
  lessonId: string;
  body: string;
  moods: ReadonlyArray<string>;
  createdAt: FirebaseFirestoreTypes.Timestamp;
  serverCreatedAt?: FirebaseFirestoreTypes.Timestamp;
}

interface SaveReflectionInput {
  lessonId: string;
  body: string;
  moods: ReadonlyArray<string>;
}

/**
 * Writes a new reflection under the current user's reflections
 * subcollection. Returns the generated doc id. Caller should
 * await the anonymous-auth bootstrap before calling (we await it
 * here defensively too — idempotent).
 */
export async function saveReflection(input: SaveReflectionInput): Promise<string> {
  const user = await ensureAnonymousAuth();
  const ref = await firestore()
    .collection('users')
    .doc(user.uid)
    .collection('reflections')
    .add({
      lessonId: input.lessonId,
      body: input.body,
      moods: Array.from(input.moods),
      createdAt: firestore.Timestamp.now(),
      serverCreatedAt: firestore.FieldValue.serverTimestamp(),
    });
  return ref.id;
}
