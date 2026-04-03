import { describe, it, expect } from 'vitest';
import {
  isEnvTruthy,
  isEnvDefinedFalsy,
  validateBoundedIntEnvVar,
  createCombinedAbortSignal,
} from './env_utils';

describe('isEnvTruthy', () => {
  it.each(['1', 'true', 'yes', 'on', 'TRUE', 'YES', 'ON'])(
    'returns true for %s',
    v => expect(isEnvTruthy(v)).toBe(true),
  );

  it.each(['0', 'false', 'no', 'off', '', undefined])(
    'returns false for %s',
    v => expect(isEnvTruthy(v)).toBe(false),
  );

  it('handles boolean true', () => expect(isEnvTruthy(true)).toBe(true));
  it('handles boolean false', () => expect(isEnvTruthy(false)).toBe(false));
});

describe('isEnvDefinedFalsy', () => {
  it.each(['0', 'false', 'no', 'off'])(
    'returns true for %s',
    v => expect(isEnvDefinedFalsy(v)).toBe(true),
  );

  it('returns false for undefined', () => expect(isEnvDefinedFalsy(undefined)).toBe(false));
  it('returns false for truthy values', () => expect(isEnvDefinedFalsy('1')).toBe(false));
});

describe('validateBoundedIntEnvVar', () => {
  it('returns default when value is undefined', () => {
    const r = validateBoundedIntEnvVar('X', undefined, 10, 100);
    expect(r).toEqual({ effective: 10, status: 'valid' });
  });

  it('returns valid parsed value within range', () => {
    const r = validateBoundedIntEnvVar('X', '50', 10, 100);
    expect(r).toEqual({ effective: 50, status: 'valid' });
  });

  it('caps value exceeding upperLimit', () => {
    const r = validateBoundedIntEnvVar('X', '200', 10, 100);
    expect(r.effective).toBe(100);
    expect(r.status).toBe('capped');
  });

  it('returns invalid for non-numeric string', () => {
    const r = validateBoundedIntEnvVar('X', 'abc', 10, 100);
    expect(r.effective).toBe(10);
    expect(r.status).toBe('invalid');
  });
});

describe('createCombinedAbortSignal', () => {
  it('signal is not aborted initially', () => {
    const { signal, cleanup } = createCombinedAbortSignal(undefined);
    expect(signal.aborted).toBe(false);
    cleanup();
  });

  it('aborts when primary signal aborts', () => {
    const ctrl = new AbortController();
    const { signal, cleanup } = createCombinedAbortSignal(ctrl.signal);
    ctrl.abort();
    expect(signal.aborted).toBe(true);
    cleanup();
  });

  it('immediately aborts when signal is already aborted', () => {
    const ctrl = new AbortController();
    ctrl.abort();
    const { signal } = createCombinedAbortSignal(ctrl.signal);
    expect(signal.aborted).toBe(true);
  });
});
