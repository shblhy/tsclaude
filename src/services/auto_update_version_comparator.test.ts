import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { AutoUpdateVersionComparator } from './auto_update_version_comparator.js';

describe('AutoUpdateVersionComparator', () => {
  describe('shouldAutoUpdate', () => {
    it('returns true when newer version available and auto-update on', () => {
      const c = new AutoUpdateVersionComparator(true);
      assert.ok(c.shouldAutoUpdate('1.0.0', '2.0.0'));
    });

    it('returns false when auto-update off', () => {
      const c = new AutoUpdateVersionComparator(false);
      assert.ok(!c.shouldAutoUpdate('1.0.0', '2.0.0'));
    });

    it('returns false when already up to date', () => {
      const c = new AutoUpdateVersionComparator(true);
      assert.ok(!c.shouldAutoUpdate('2.0.0', '2.0.0'));
    });

    it('returns false when current is newer', () => {
      const c = new AutoUpdateVersionComparator(true);
      assert.ok(!c.shouldAutoUpdate('3.0.0', '2.0.0'));
    });
  });

  describe('isBreakingChange', () => {
    it('returns true for major version bump', () => {
      const c = new AutoUpdateVersionComparator(true);
      assert.ok(c.isBreakingChange('1.5.0', '2.0.0'));
    });

    it('returns false for minor version bump', () => {
      const c = new AutoUpdateVersionComparator(true);
      assert.ok(!c.isBreakingChange('1.0.0', '1.1.0'));
    });

    it('returns false for patch bump', () => {
      const c = new AutoUpdateVersionComparator(true);
      assert.ok(!c.isBreakingChange('1.0.0', '1.0.1'));
    });
  });

  describe('getUpdateType', () => {
    it('returns major for major bump', () => {
      const c = new AutoUpdateVersionComparator(true);
      assert.equal(c.getUpdateType('1.0.0', '2.0.0'), 'major');
    });

    it('returns minor for minor bump', () => {
      const c = new AutoUpdateVersionComparator(true);
      assert.equal(c.getUpdateType('1.0.0', '1.1.0'), 'minor');
    });

    it('returns patch for patch bump', () => {
      const c = new AutoUpdateVersionComparator(true);
      assert.equal(c.getUpdateType('1.0.0', '1.0.1'), 'patch');
    });

    it('returns none when same', () => {
      const c = new AutoUpdateVersionComparator(true);
      assert.equal(c.getUpdateType('1.0.0', '1.0.0'), 'none');
    });
  });

  describe('formatUpdateSummary', () => {
    it('includes from and to versions', () => {
      const c = new AutoUpdateVersionComparator(true);
      const s = c.formatUpdateSummary('1.0.0', '2.0.0');
      assert.ok(s.includes('1.0.0'));
      assert.ok(s.includes('2.0.0'));
    });

    it('includes update type', () => {
      const c = new AutoUpdateVersionComparator(true);
      const s = c.formatUpdateSummary('1.0.0', '2.0.0');
      assert.ok(s.includes('major'));
    });
  });
});
