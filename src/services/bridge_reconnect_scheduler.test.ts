import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { BridgeReconnectScheduler } from './bridge_reconnect_scheduler.ts';

describe('BridgeReconnectScheduler', () => {
  describe('getDelay', () => {
    it('first-attempt-is-positive', () => {
      const scheduler = new BridgeReconnectScheduler();
      const delay = scheduler.getDelay(0);
      assert.ok(delay > 0);
    });

    it('increases-with-attempts', () => {
      const scheduler = new BridgeReconnectScheduler();
      const d0 = scheduler.getDelay(0);
      const d3 = scheduler.getDelay(3);
      assert.ok(d3 > d0);
    });

    it('caps-at-max-delay', () => {
      const scheduler = new BridgeReconnectScheduler({ maxDelay: 5000 });
      const delay = scheduler.getDelay(100);
      assert.ok(delay <= 5000 + 1000); // +1000 for jitter
    });
  });

  describe('shouldReconnect', () => {
    it('allows-reconnect-within-limit', () => {
      const scheduler = new BridgeReconnectScheduler({ maxAttempts: 5 });
      assert.equal(scheduler.shouldReconnect(4), true);
    });

    it('denies-reconnect-at-limit', () => {
      const scheduler = new BridgeReconnectScheduler({ maxAttempts: 5 });
      assert.equal(scheduler.shouldReconnect(5), false);
    });

    it('denies-reconnect-beyond-limit', () => {
      const scheduler = new BridgeReconnectScheduler({ maxAttempts: 3 });
      assert.equal(scheduler.shouldReconnect(10), false);
    });
  });

  describe('reset', () => {
    it('resets-attempt-count', () => {
      const scheduler = new BridgeReconnectScheduler({ maxAttempts: 2 });
      scheduler.incrementAttempt();
      scheduler.incrementAttempt();
      assert.equal(scheduler.shouldReconnect(scheduler.getAttempt()), false);
      scheduler.reset();
      assert.equal(scheduler.getAttempt(), 0);
    });
  });

  describe('incrementAttempt', () => {
    it('starts-at-zero', () => {
      const scheduler = new BridgeReconnectScheduler();
      assert.equal(scheduler.getAttempt(), 0);
    });

    it('increments-each-call', () => {
      const scheduler = new BridgeReconnectScheduler();
      scheduler.incrementAttempt();
      scheduler.incrementAttempt();
      assert.equal(scheduler.getAttempt(), 2);
    });
  });
});
