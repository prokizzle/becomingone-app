import { INTER_FACE } from './interFace';

describe('INTER_FACE', () => {
  it('maps 400 to Inter', () => {
    expect(INTER_FACE['400']).toBe('Inter');
  });
  it('maps 500 to Inter-Medium', () => {
    expect(INTER_FACE['500']).toBe('Inter-Medium');
  });
  it('maps 600 to Inter-SemiBold', () => {
    expect(INTER_FACE['600']).toBe('Inter-SemiBold');
  });
  it('maps 700 to Inter-Bold', () => {
    expect(INTER_FACE['700']).toBe('Inter-Bold');
  });
  it('has exactly 4 entries', () => {
    expect(Object.keys(INTER_FACE)).toHaveLength(4);
  });
});
