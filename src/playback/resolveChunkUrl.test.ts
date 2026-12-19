import { resolveChunkUrl } from './resolveChunkUrl';

const mockGetDownloadURL = jest.fn((path: string) => Promise.resolve(`https://signed.test/${path}`));
let mockBucket: string | undefined = 'my-app.firebasestorage.app';
let mockUseSupabase = false;

jest.mock('./log', () => ({ playbackLog: jest.fn() }));
jest.mock('../firebase/storage', () => ({
  getDownloadURL: (path: string) => mockGetDownloadURL(path),
  getStorageBucket: () => mockBucket,
}));
jest.mock('../supabase/config', () => ({
  get USE_SUPABASE() {
    return mockUseSupabase;
  },
}));

const RAW_OWN_BUCKET = 'https://storage.googleapis.com/my-app.firebasestorage.app/chunks/a.mp3';

beforeEach(() => {
  mockGetDownloadURL.mockClear();
  mockBucket = 'my-app.firebasestorage.app';
  mockUseSupabase = false;
});

describe('resolveChunkUrl', () => {
  it.each([
    ['a public URL', 'https://cdn.example.com/audio/a.mp3'],
    ['a signed Firebase URL', 'https://firebasestorage.googleapis.com/v0/b/x/o/a.mp3?token=t'],
    ['a raw GCS URL in another bucket', 'https://storage.googleapis.com/other-bucket/a.mp3'],
    [
      'a bucket whose name only starts with the configured one',
      'https://storage.googleapis.com/my-app.firebasestorage.app-public/a.mp3',
    ],
    ['an upper-case scheme', 'HTTPS://cdn.example.com/a.mp3'],
  ])('passes %s through unchanged', async (_label, url) => {
    await expect(resolveChunkUrl(url)).resolves.toBe(url);
    expect(mockGetDownloadURL).not.toHaveBeenCalled();
  });

  it('signs a raw GCS URL in the configured bucket', async () => {
    await expect(resolveChunkUrl(RAW_OWN_BUCKET)).resolves.toBe('https://signed.test/chunks/a.mp3');
    expect(mockGetDownloadURL).toHaveBeenCalledWith('chunks/a.mp3');
  });

  it('follows the configured bucket instead of a fixed one', async () => {
    mockBucket = 'renamed.appspot.com';
    await resolveChunkUrl('https://storage.googleapis.com/renamed.appspot.com/b.mp3');
    expect(mockGetDownloadURL).toHaveBeenCalledWith('b.mp3');
    await expect(resolveChunkUrl(RAW_OWN_BUCKET)).resolves.toBe(RAW_OWN_BUCKET);
  });

  it('passes raw GCS URLs through when no bucket is configured', async () => {
    mockBucket = undefined;
    await expect(resolveChunkUrl(RAW_OWN_BUCKET)).resolves.toBe(RAW_OWN_BUCKET);
  });

  it('never signs an absolute URL in Supabase mode', async () => {
    mockUseSupabase = true;
    await expect(resolveChunkUrl(RAW_OWN_BUCKET)).resolves.toBe(RAW_OWN_BUCKET);
    expect(mockGetDownloadURL).not.toHaveBeenCalled();
  });

  it('signs a bare storage path', async () => {
    await expect(resolveChunkUrl('ambient/rain-loop.mp3')).resolves.toBe(
      'https://signed.test/ambient/rain-loop.mp3',
    );
  });

  it('rejects when signing fails', async () => {
    mockGetDownloadURL.mockRejectedValueOnce(new Error('object-not-found'));
    await expect(resolveChunkUrl('missing.mp3')).rejects.toThrow('object-not-found');
  });
});
