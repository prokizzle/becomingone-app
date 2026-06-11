import type { Async } from './types';

export function loading<T>(): Async<T> {
  return { status: 'loading' };
}
