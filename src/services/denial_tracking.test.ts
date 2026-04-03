/**
 * TDD: DenialTracking 权限拒绝追踪测试
 */
import { describe, it, expect } from 'vitest';
import {
  createDenialTrackingState,
  recordDenial,
  recordSuccess,
  shouldFallbackToPrompting,
  DENIAL_LIMITS,
} from './denial_tracking.js';

describe('createDenialTrackingState', () => {
  it('creates initial state with zero counters', () => {
    const state = createDenialTrackingState();
    expect(state.consecutiveDenials).toBe(0);
    expect(state.totalDenials).toBe(0);
  });
});

describe('recordDenial', () => {
  it('increments both counters', () => {
    const state = createDenialTrackingState();
    const next = recordDenial(state);
    expect(next.consecutiveDenials).toBe(1);
    expect(next.totalDenials).toBe(1);
  });

  it('does not mutate original state', () => {
    const state = createDenialTrackingState();
    recordDenial(state);
    expect(state.consecutiveDenials).toBe(0);
    expect(state.totalDenials).toBe(0);
  });

  it('accumulates consecutive denials', () => {
    let state = createDenialTrackingState();
    state = recordDenial(state);
    state = recordDenial(state);
    state = recordDenial(state);
    expect(state.consecutiveDenials).toBe(3);
    expect(state.totalDenials).toBe(3);
  });
});

describe('recordSuccess', () => {
  it('resets consecutive denials to zero', () => {
    let state = createDenialTrackingState();
    state = recordDenial(state);
    state = recordDenial(state);
    state = recordSuccess(state);
    expect(state.consecutiveDenials).toBe(0);
  });

  it('does NOT reset total denials', () => {
    let state = createDenialTrackingState();
    state = recordDenial(state);
    state = recordDenial(state);
    state = recordSuccess(state);
    expect(state.totalDenials).toBe(2);
  });

  it('returns same object when consecutive denials already zero (optimization)', () => {
    const state = createDenialTrackingState();
    const next = recordSuccess(state);
    expect(next).toBe(state); // same reference
  });

  it('does not mutate original state', () => {
    let state = createDenialTrackingState();
    state = recordDenial(state);
    const withDenial = state;
    recordSuccess(state);
    expect(withDenial.consecutiveDenials).toBe(1);
  });
});

describe('shouldFallbackToPrompting', () => {
  it('returns false for fresh state', () => {
    expect(shouldFallbackToPrompting(createDenialTrackingState())).toBe(false);
  });

  it('returns true when consecutive denials reach limit', () => {
    let state = createDenialTrackingState();
    for (let i = 0; i < DENIAL_LIMITS.maxConsecutive; i++) {
      state = recordDenial(state);
    }
    expect(shouldFallbackToPrompting(state)).toBe(true);
  });

  it('returns true when total denials reach limit', () => {
    let state = createDenialTrackingState();
    // Alternate deny/success to accumulate totalDenials without hitting consecutive limit
    for (let i = 0; i < DENIAL_LIMITS.maxTotal; i++) {
      state = recordDenial(state);
      state = recordSuccess(state);
    }
    expect(shouldFallbackToPrompting(state)).toBe(true);
  });

  it('returns false below both limits', () => {
    let state = createDenialTrackingState();
    state = recordDenial(state);
    state = recordDenial(state);
    // Below maxConsecutive (3) and maxTotal (20)
    expect(shouldFallbackToPrompting(state)).toBe(false);
  });

  it('resets consecutive after success and clears fallback trigger', () => {
    let state = createDenialTrackingState();
    state = recordDenial(state);
    state = recordDenial(state);
    state = recordDenial(state); // hits limit
    expect(shouldFallbackToPrompting(state)).toBe(true);
    state = recordSuccess(state);
    expect(shouldFallbackToPrompting(state)).toBe(false);
  });
});

describe('DENIAL_LIMITS', () => {
  it('has positive limits', () => {
    expect(DENIAL_LIMITS.maxConsecutive).toBeGreaterThan(0);
    expect(DENIAL_LIMITS.maxTotal).toBeGreaterThan(0);
  });
});
