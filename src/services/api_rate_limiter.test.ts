/**
 * Tests for ApiRateLimiter
 */
import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { ApiRateLimiter } from './api_rate_limiter.js';

describe('ApiRateLimiter', () => {
  describe('isAllowed', () => {
    it('allows first request', () => {
      const limiter = new ApiRateLimiter({ maxRequests: 5, windowMs: 1000 });
      assert.equal(limiter.isAllowed('client1'), true);
    });

    it('allows requests within limit', () => {
      const limiter = new ApiRateLimiter({ maxRequests: 3, windowMs: 1000 });
      assert.equal(limiter.isAllowed('client1'), true);
      assert.equal(limiter.isAllowed('client1'), true);
      assert.equal(limiter.isAllowed('client1'), true);
    });

    it('blocks request exceeding limit', () => {
      const limiter = new ApiRateLimiter({ maxRequests: 2, windowMs: 1000 });
      limiter.isAllowed('client1');
      limiter.isAllowed('client1');
      assert.equal(limiter.isAllowed('client1'), false);
    });

    it('tracks clients independently', () => {
      const limiter = new ApiRateLimiter({ maxRequests: 1, windowMs: 1000 });
      assert.equal(limiter.isAllowed('client1'), true);
      assert.equal(limiter.isAllowed('client2'), true);
      assert.equal(limiter.isAllowed('client1'), false);
      assert.equal(limiter.isAllowed('client2'), false);
    });
  });

  describe('getRemainingRequests', () => {
    it('returns max requests for new client', () => {
      const limiter = new ApiRateLimiter({ maxRequests: 5, windowMs: 1000 });
      assert.equal(limiter.getRemainingRequests('client1'), 5);
    });

    it('decrements remaining after each request', () => {
      const limiter = new ApiRateLimiter({ maxRequests: 5, windowMs: 1000 });
      limiter.isAllowed('client1');
      assert.equal(limiter.getRemainingRequests('client1'), 4);
      limiter.isAllowed('client1');
      assert.equal(limiter.getRemainingRequests('client1'), 3);
    });

    it('returns 0 when limit exhausted', () => {
      const limiter = new ApiRateLimiter({ maxRequests: 2, windowMs: 1000 });
      limiter.isAllowed('client1');
      limiter.isAllowed('client1');
      assert.equal(limiter.getRemainingRequests('client1'), 0);
    });

    it('does not go below 0 when blocked', () => {
      const limiter = new ApiRateLimiter({ maxRequests: 1, windowMs: 1000 });
      limiter.isAllowed('client1');
      limiter.isAllowed('client1'); // blocked
      assert.equal(limiter.getRemainingRequests('client1'), 0);
    });
  });

  describe('reset', () => {
    it('resets a specific client', () => {
      const limiter = new ApiRateLimiter({ maxRequests: 2, windowMs: 1000 });
      limiter.isAllowed('client1');
      limiter.isAllowed('client1');
      assert.equal(limiter.isAllowed('client1'), false);
      limiter.reset('client1');
      assert.equal(limiter.isAllowed('client1'), true);
    });

    it('reset does not affect other clients', () => {
      const limiter = new ApiRateLimiter({ maxRequests: 1, windowMs: 1000 });
      limiter.isAllowed('client1');
      limiter.isAllowed('client2');
      limiter.reset('client1');
      assert.equal(limiter.getRemainingRequests('client1'), 1);
      assert.equal(limiter.getRemainingRequests('client2'), 0);
    });

    it('resetting unknown client is no-op', () => {
      const limiter = new ApiRateLimiter({ maxRequests: 5, windowMs: 1000 });
      assert.doesNotThrow(() => limiter.reset('unknown'));
    });
  });

  describe('resetAll', () => {
    it('resets all clients', () => {
      const limiter = new ApiRateLimiter({ maxRequests: 1, windowMs: 1000 });
      limiter.isAllowed('client1');
      limiter.isAllowed('client2');
      limiter.resetAll();
      assert.equal(limiter.getRemainingRequests('client1'), 1);
      assert.equal(limiter.getRemainingRequests('client2'), 1);
    });
  });

  describe('getRequestCount', () => {
    it('returns 0 for new client', () => {
      const limiter = new ApiRateLimiter({ maxRequests: 5, windowMs: 1000 });
      assert.equal(limiter.getRequestCount('client1'), 0);
    });

    it('returns count of allowed requests', () => {
      const limiter = new ApiRateLimiter({ maxRequests: 5, windowMs: 1000 });
      limiter.isAllowed('client1');
      limiter.isAllowed('client1');
      assert.equal(limiter.getRequestCount('client1'), 2);
    });

    it('does not count blocked requests', () => {
      const limiter = new ApiRateLimiter({ maxRequests: 2, windowMs: 1000 });
      limiter.isAllowed('client1');
      limiter.isAllowed('client1');
      limiter.isAllowed('client1'); // blocked
      assert.equal(limiter.getRequestCount('client1'), 2);
    });
  });
});
