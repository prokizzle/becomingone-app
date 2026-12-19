// Mock Firebase modules before imports.
import { callable } from './functions';
import { getDownloadURL, getStorageBucket } from './storage';
import { saveReflection } from './reflections';

jest.mock('@react-native-firebase/functions', () => ({ __esModule: true, default: () => ({ httpsCallable: () => () => Promise.resolve({ data: null }) }) }));
jest.mock('@react-native-firebase/storage', () => ({
  __esModule: true,
  default: () => ({
    app: { options: { storageBucket: 'my-app.firebasestorage.app' } },
    ref: () => ({ getDownloadURL: () => Promise.resolve('https://x.com/file') }),
  }),
}));
jest.mock('@react-native-firebase/firestore', () => ({
  __esModule: true,
  default: () => ({}),
  FirebaseFirestoreTypes: { Timestamp: { now: () => ({ toMillis: () => Date.now() }) }, FieldValue: { serverTimestamp: () => 'stamp' } },
}));
jest.mock('@react-native-firebase/auth', () => ({
  __esModule: true,
  default: () => ({
    currentUser: null,
    signInAnonymously: () => Promise.resolve({ user: { uid: 'test-uid' } }),
    onAuthStateChanged: () => () => {},
  }),
}));

describe('callable function factory', () => {
  it('callable returns a function', () => {
    expect(typeof callable).toBe('function');
    const fn = callable('testFunction');
    expect(typeof fn).toBe('function');
  });

  it('returned function resolves with data', async () => {
    const fn = callable<{ name: string }, { ok: boolean }>('testFunction');
    const result = await fn({ name: 'test' });
    expect(result).toBeNull();
  });
});

describe('storage helpers', () => {
  it('getDownloadURL is a function', () => {
    expect(typeof getDownloadURL).toBe('function');
  });

  it('getStorageBucket reads the bucket from the Firebase app config', () => {
    expect(getStorageBucket()).toBe('my-app.firebasestorage.app');
  });
});

describe('reflections module', () => {
  it('saveReflection is a function', () => {
    expect(typeof saveReflection).toBe('function');
  });
});
