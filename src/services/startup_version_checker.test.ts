import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { StartupVersionChecker } from './startup_version_checker.js';

describe('StartupVersionChecker', () => {
  describe('parseVersion', () => {
    it('parses semantic version', () => {
      const c = new StartupVersionChecker();
      const v = c.parseVersion('1.2.3');
      assert.deepEqual(v, { major: 1, minor: 2, patch: 3 });
    });

    it('returns null for invalid version', () => {
      const c = new StartupVersionChecker();
      assert.equal(c.parseVersion('invalid'), null);
    });

    it('parses version with v prefix', () => {
      const c = new StartupVersionChecker();
      const v = c.parseVersion('v2.1.0');
      assert.deepEqual(v, { major: 2, minor: 1, patch: 0 });
    });
  });

  describe('compare', () => {
    it('returns 0 for equal versions', () => {
      const c = new StartupVersionChecker();
      assert.equal(c.compare('1.0.0', '1.0.0'), 0);
    });

    it('returns 1 when first is newer', () => {
      const c = new StartupVersionChecker();
      assert.equal(c.compare('2.0.0', '1.0.0'), 1);
    });

    it('returns -1 when first is older', () => {
      const c = new StartupVersionChecker();
      assert.equal(c.compare('1.0.0', '2.0.0'), -1);
    });

    it('compares minor version', () => {
      const c = new StartupVersionChecker();
      assert.equal(c.compare('1.2.0', '1.1.0'), 1);
    });

    it('compares patch version', () => {
      const c = new StartupVersionChecker();
      assert.equal(c.compare('1.0.1', '1.0.0'), 1);
    });
  });

  describe('isOutdated', () => {
    it('returns false when current is latest', () => {
      const c = new StartupVersionChecker();
      assert.ok(!c.isOutdated('2.0.0', '2.0.0'));
    });

    it('returns true when current is older', () => {
      const c = new StartupVersionChecker();
      assert.ok(c.isOutdated('1.0.0', '2.0.0'));
    });

    it('returns false when current is newer', () => {
      const c = new StartupVersionChecker();
      assert.ok(!c.isOutdated('3.0.0', '2.0.0'));
    });
  });

  describe('formatUpdateMessage', () => {
    it('includes current and latest versions', () => {
      const c = new StartupVersionChecker();
      const msg = c.formatUpdateMessage('1.0.0', '2.0.0');
      assert.ok(msg.includes('1.0.0'));
      assert.ok(msg.includes('2.0.0'));
    });
  });

  describe('isMajorUpdate', () => {
    it('returns true for major version bump', () => {
      const c = new StartupVersionChecker();
      assert.ok(c.isMajorUpdate('1.0.0', '2.0.0'));
    });

    it('returns false for minor update', () => {
      const c = new StartupVersionChecker();
      assert.ok(!c.isMajorUpdate('1.0.0', '1.1.0'));
    });
  });
});
