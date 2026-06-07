// Cloud Functions callable helpers.
//
// Functions are deployed to the `your-firebase-project` project — same project
// id Auth + Firestore + Storage target. Default region is us-central1.

import functions from '@react-native-firebase/functions';

export function callable<Req = unknown, Resp = unknown>(name: string) {
  const handler = functions().httpsCallable<Req, Resp>(name);
  return (data: Req): Promise<Resp> => handler(data).then((result) => result.data);
}
