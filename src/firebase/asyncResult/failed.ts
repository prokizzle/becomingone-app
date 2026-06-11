import type { Async } from './types';

export function failed<T>(error: unknown): Async<T> {
  return {
    status: 'error',
    error: error instanceof Error ? error : new Error(String(error)),
  };
}
