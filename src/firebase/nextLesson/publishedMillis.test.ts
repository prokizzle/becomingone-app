import { publishedMillis } from './publishedMillis';

describe('publishedMillis', () => {
  it('returns MAX_SAFE_INTEGER when publishedAt is absent', () => {
    expect(publishedMillis({})).toBe(Number.MAX_SAFE_INTEGER);
  });

  it('prefers toMillis() when available', () => {
    expect(publishedMillis({ publishedAt: { toMillis: () => 1_700_000_000_000 } })).toBe(
      1_700_000_000_000,
    );
  });

  it('falls back to seconds * 1000 when toMillis is unavailable', () => {
    expect(publishedMillis({ publishedAt: { seconds: 1_700_000_000 } })).toBe(
      1_700_000_000_000,
    );
  });

  it('returns MAX_SAFE_INTEGER when both toMillis and seconds are missing', () => {
    expect(publishedMillis({ publishedAt: {} })).toBe(Number.MAX_SAFE_INTEGER);
  });
});
