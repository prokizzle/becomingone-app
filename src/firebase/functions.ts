// Cloud Functions callable helpers.
//
// Calls go to the same Firebase project as Auth, Firestore and Storage.
// Default region is us-central1.

import functions from '@react-native-firebase/functions';

export function callable<Req = unknown, Resp = unknown>(name: string) {
  const handler = functions().httpsCallable<Req, Resp>(name);
  return (data: Req): Promise<Resp> => handler(data).then((result) => result.data);
}
