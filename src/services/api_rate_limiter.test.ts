/**
 * Tests for ApiRateLimiter
 */
import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { ApiRateLimiter } from './api_rate_limiter.js';

describe('ApiRateLimiter', () => {
  describe('constructor', () => {
    it('creates with given limit per window', () => {
      const r = new ApiRateLimiter(10, 1000);
      assert.equal(r.getLimit(), 10);
    });
    it('starts with zero requests', () => {
      const r = new ApiRateLimiter(10, 1000);
      assert.equal(r.getRequestCount(), 0);
    });
  });

  describe('tryAcquire', () => {
    it('returns true on first request', () => {
      const r = new ApiRateLimiter(5, 1000);
      assert.equal(r.tryAcquire(), true);
    });
    it('allows up to limit requests', () => {
      const r = new ApiRateLimiter(3, 1000);
      assert.equal(r.tryAcquire(), true);
      assert.equal(r.tryAcquire(), true);
      assert.equal(r.tryAcquire(), true);
    });
    it('returns false when limit exceeded', () => {
      const r = new ApiRateLimiter(2, 1000);
      r.tryAcquire();
      r.tryAcquire();
      assert.equal(r.tryAcquire(), false);
    });
    it('increments request count', () => {
      const r = new ApiRateLimiter(10, 1000);
      r.tryAcquire();
      r.tryAcquire();
      assert.equal(r.getRequestCount(), 2);
    });
    it('does not increment count when denied', () => {
      const r = new ApiRateLimiter(1, 1000);
      r.tryAcquire();
      r.tryAcquire();
      assert.equal(r.getRequestCount(), 1);
    });
  });

  describe('getRemaining', () => {
    it('returns full limit initially', () => {
      const r = new ApiRateLimiter(10, 1000);
      assert.equal(r.getRemaining(), 10);
    });
    it('decreases with each successful acquire', () => {
      const r = new ApiRateLimiter(10, 1000);
      r.tryAcquire();
      r.tryAcquire();
      assert.equal(r.getRemaining(), 8);
    });
    it('stays at zero when exhausted', () => {
      const r = new ApiRateLimiter(2, 1000);
      r.tryAcquire();
      r.tryAcquire();
      r.tryAcquire();
      assert.equal(r.getRemaining(), 0);
    });
  });

  describe('reset', () => {
    it('clears request count', () => {
      const r = new ApiRateLimiter(5, 1000);
      r.tryAcquire();
      r.tryAcquire();
      r.reset();
      assert.equal(r.getRequestCount(), 0);
    });
    it('allows new requests after reset', () => {
      const r = new ApiRateLimiter(1, 1000);
      r.tryAcquire();
      assert.equal(r.tryAcquire(), false);
      r.reset();
      assert.equal(r.tryAcquire(), true);
    });
  });

  describe('isThrottled', () => {
    it('false when under limit', () => {
      const r = new ApiRateLimiter(10, 1000);
      r.tryAcquire();
      assert.equal(r.isThrottled(), false);
    });
    it('true when limit reached', () => {
      const r = new ApiRateLimiter(2, 1000);
      r.tryAcquire();
      r.tryAcquire();
      assert.equal(r.isThrottled(), true);
    });
  });
});
