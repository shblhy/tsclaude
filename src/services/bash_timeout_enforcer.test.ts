import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { BashTimeoutEnforcer } from './bash_timeout_enforcer.js';

describe('BashTimeoutEnforcer', () => {
  describe('isValidTimeout', () => {
    it('accepts positive timeout', () => {
      const e = new BashTimeoutEnforcer();
      assert.ok(e.isValidTimeout(5000));
    });

    it('rejects zero timeout', () => {
      const e = new BashTimeoutEnforcer();
      assert.ok(!e.isValidTimeout(0));
    });

    it('rejects negative timeout', () => {
      const e = new BashTimeoutEnforcer();
      assert.ok(!e.isValidTimeout(-1));
    });

    it('accepts timeout within max', () => {
      const e = new BashTimeoutEnforcer(60000);
      assert.ok(e.isValidTimeout(30000));
    });

    it('rejects timeout exceeding max', () => {
      const e = new BashTimeoutEnforcer(60000);
      assert.ok(!e.isValidTimeout(120000));
    });
  });

  describe('clampTimeout', () => {
    it('returns timeout when within range', () => {
      const e = new BashTimeoutEnforcer(60000);
      assert.equal(e.clampTimeout(30000), 30000);
    });

    it('returns max when timeout exceeds max', () => {
      const e = new BashTimeoutEnforcer(60000);
      assert.equal(e.clampTimeout(120000), 60000);
    });

    it('returns default when timeout is 0', () => {
      const e = new BashTimeoutEnforcer(60000, 10000);
      assert.equal(e.clampTimeout(0), 10000);
    });
  });

  describe('getDefaultTimeout', () => {
    it('returns configured default', () => {
      const e = new BashTimeoutEnforcer(60000, 15000);
      assert.equal(e.getDefaultTimeout(), 15000);
    });

    it('returns 30000 when not configured', () => {
      const e = new BashTimeoutEnforcer();
      assert.equal(e.getDefaultTimeout(), 30000);
    });
  });

  describe('formatTimeout', () => {
    it('formats milliseconds as seconds', () => {
      const e = new BashTimeoutEnforcer();
      assert.equal(e.formatTimeout(5000), '5s');
    });

    it('formats sub-second as ms', () => {
      const e = new BashTimeoutEnforcer();
      assert.equal(e.formatTimeout(500), '500ms');
    });

    it('formats minutes', () => {
      const e = new BashTimeoutEnforcer();
      assert.equal(e.formatTimeout(120000), '2m');
    });
  });

  describe('hasTimedOut', () => {
    it('returns false when within timeout', () => {
      const e = new BashTimeoutEnforcer();
      const start = Date.now() - 100;
      assert.ok(!e.hasTimedOut(start, 5000));
    });

    it('returns true when elapsed exceeds timeout', () => {
      const e = new BashTimeoutEnforcer();
      const start = Date.now() - 10000;
      assert.ok(e.hasTimedOut(start, 5000));
    });
  });
});
