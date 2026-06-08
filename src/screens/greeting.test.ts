import { greetingFor } from './greeting';

describe('greetingFor', () => {
  it('returns Good morning before noon', () => {
    expect(greetingFor(0)).toBe('Good morning');
    expect(greetingFor(6)).toBe('Good morning');
    expect(greetingFor(11)).toBe('Good morning');
  });

  it('returns Good afternoon between noon and 5pm', () => {
    expect(greetingFor(12)).toBe('Good afternoon');
    expect(greetingFor(14)).toBe('Good afternoon');
    expect(greetingFor(16)).toBe('Good afternoon');
  });

  it('returns Good evening from 5pm onward', () => {
    expect(greetingFor(17)).toBe('Good evening');
    expect(greetingFor(20)).toBe('Good evening');
    expect(greetingFor(23)).toBe('Good evening');
  });

  it('handles boundary: 11am is morning, 12pm is afternoon', () => {
    expect(greetingFor(11)).toBe('Good morning');
    expect(greetingFor(12)).toBe('Good afternoon');
  });

  it('handles boundary: 4pm is afternoon, 5pm is evening', () => {
    expect(greetingFor(16)).toBe('Good afternoon');
    expect(greetingFor(17)).toBe('Good evening');
  });
});
