import { failed, loading, ready } from './index';

describe('asyncResult helpers', () => {
  test('loading() returns the loading variant', () => {
    expect(loading()).toEqual({ status: 'loading' });
  });

  test('ready() wraps the payload', () => {
    expect(ready(42)).toEqual({ status: 'ready', data: 42 });
  });

  test('ready() preserves the payload by reference', () => {
    const payload = { id: 'a' };
    const res = ready(payload);
    expect(res.data).toBe(payload);
  });

  test('failed() wraps an Error directly', () => {
    const err = new Error('boom');
    const res = failed<number>(err);
    expect(res.status).toBe('error');
    expect(res.error).toBe(err);
  });

  test('failed() coerces non-Error values into Error', () => {
    const res = failed<number>('boom');
    expect(res.status).toBe('error');
    expect(res.error).toBeInstanceOf(Error);
    expect(res.error?.message).toBe('boom');
  });

  test('failed() coerces undefined', () => {
    const res = failed<number>(undefined);
    expect(res.error).toBeInstanceOf(Error);
  });
});
