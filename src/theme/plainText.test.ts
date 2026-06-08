import React from 'react';
import { plainTextFromChildren } from './plainText';

// Use string component names to avoid importing react-native (Flow syntax issue).
const T = 'Text' as unknown as React.ComponentType<{ children?: React.ReactNode }>;
const V = 'View' as unknown as React.ComponentType<{ children?: React.ReactNode }>;

describe('plainTextFromChildren', () => {
  it('returns empty string for null', () => {
    expect(plainTextFromChildren(null)).toBe('');
  });

  it('returns empty string for undefined', () => {
    expect(plainTextFromChildren(undefined)).toBe('');
  });

  it('returns empty string for boolean true', () => {
    expect(plainTextFromChildren(true)).toBe('');
  });

  it('returns empty string for boolean false', () => {
    expect(plainTextFromChildren(false)).toBe('');
  });

  it('returns the string itself', () => {
    expect(plainTextFromChildren('hello')).toBe('hello');
  });

  it('converts number to string', () => {
    expect(plainTextFromChildren(42)).toBe('42');
  });

  it('concatenates multiple children', () => {
    const result = plainTextFromChildren(['a', 'b', 'c']);
    expect(result).toBe('abc');
  });

  it('recursively flattens React elements', () => {
    const el = React.createElement(T, null, 'Hello World');
    expect(plainTextFromChildren(el)).toBe('Hello World');
  });

  it('handles nested elements', () => {
    const el = React.createElement(V, null,
      React.createElement(T, null, 'Deep')
    );
    expect(plainTextFromChildren(el)).toBe('Deep');
  });

  it('skips elements with null children', () => {
    const el = React.createElement(V, null, null);
    expect(plainTextFromChildren(el)).toBe('');
  });

  it('handles mixed children (strings and elements)', () => {
    const el = React.createElement(V, null, 'A', React.createElement(T, null, 'B'), 'C');
    expect(plainTextFromChildren(el)).toBe('ABC');
  });
});
