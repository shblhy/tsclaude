/**
 * Tests for ConcurrentTaskLimiter
 */
import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { ConcurrentTaskLimiter } from './concurrent_task_limiter.js';

describe('ConcurrentTaskLimiter', () => {
  describe('constructor', () => {
    it('creates with max concurrency', () => {
      const l = new ConcurrentTaskLimiter(5);
      assert.equal(l.getMaxConcurrency(), 5);
    });
    it('starts with zero active tasks', () => {
      const l = new ConcurrentTaskLimiter(5);
      assert.equal(l.getActiveTasks(), 0);
    });
  });

  describe('tryStart', () => {
    it('returns true when under limit', () => {
      const l = new ConcurrentTaskLimiter(3);
      assert.equal(l.tryStart(), true);
    });
    it('increments active count', () => {
      const l = new ConcurrentTaskLimiter(3);
      l.tryStart();
      assert.equal(l.getActiveTasks(), 1);
    });
    it('returns false when at limit', () => {
      const l = new ConcurrentTaskLimiter(2);
      l.tryStart();
      l.tryStart();
      assert.equal(l.tryStart(), false);
    });
    it('does not increment when denied', () => {
      const l = new ConcurrentTaskLimiter(1);
      l.tryStart();
      l.tryStart();
      assert.equal(l.getActiveTasks(), 1);
    });
  });

  describe('finish', () => {
    it('decrements active count', () => {
      const l = new ConcurrentTaskLimiter(3);
      l.tryStart();
      l.tryStart();
      l.finish();
      assert.equal(l.getActiveTasks(), 1);
    });
    it('allows new task after finish', () => {
      const l = new ConcurrentTaskLimiter(1);
      l.tryStart();
      assert.equal(l.tryStart(), false);
      l.finish();
      assert.equal(l.tryStart(), true);
    });
    it('does not go below zero', () => {
      const l = new ConcurrentTaskLimiter(3);
      l.finish();
      assert.equal(l.getActiveTasks(), 0);
    });
  });

  describe('hasCapacity', () => {
    it('true when under limit', () => {
      const l = new ConcurrentTaskLimiter(5);
      assert.equal(l.hasCapacity(), true);
    });
    it('false when at limit', () => {
      const l = new ConcurrentTaskLimiter(2);
      l.tryStart();
      l.tryStart();
      assert.equal(l.hasCapacity(), false);
    });
  });

  describe('getAvailableSlots', () => {
    it('returns max when empty', () => {
      const l = new ConcurrentTaskLimiter(4);
      assert.equal(l.getAvailableSlots(), 4);
    });
    it('decreases with active tasks', () => {
      const l = new ConcurrentTaskLimiter(4);
      l.tryStart();
      l.tryStart();
      assert.equal(l.getAvailableSlots(), 2);
    });
  });
});
