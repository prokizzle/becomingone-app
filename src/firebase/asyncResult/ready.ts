import type { Async } from './types';

export function ready<T>(data: T): Async<T> {
  return { status: 'ready', data };
}
