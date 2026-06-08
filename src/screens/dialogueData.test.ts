import { SAMPLE_THREAD, BODY_LOCATIONS } from './dialogueData';

describe('SAMPLE_THREAD', () => {
  it('has 3 messages', () => {
    expect(SAMPLE_THREAD).toHaveLength(3);
  });

  it('alternates guide, you, guide', () => {
    expect(SAMPLE_THREAD[0].speaker).toBe('guide');
    expect(SAMPLE_THREAD[1].speaker).toBe('you');
    expect(SAMPLE_THREAD[2].speaker).toBe('guide');
  });

  it('all messages have non-empty body', () => {
    for (const msg of SAMPLE_THREAD) {
      expect(msg.body.length).toBeGreaterThan(0);
    }
  });

  it('all messages have unique ids', () => {
    const ids = SAMPLE_THREAD.map((m) => m.id);
    expect(new Set(ids).size).toBe(ids.length);
  });
});

describe('BODY_LOCATIONS', () => {
  it('has 5 locations', () => {
    expect(BODY_LOCATIONS).toHaveLength(5);
  });

  it('includes elsewhere', () => {
    expect(BODY_LOCATIONS).toContain('elsewhere');
  });
});
