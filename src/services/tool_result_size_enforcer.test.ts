import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { ToolResultSizeEnforcer } from './tool_result_size_enforcer.js';

describe('ToolResultSizeEnforcer', () => {
  describe('isWithinLimit', () => {
    it('returns true for small result', () => {
      const e = new ToolResultSizeEnforcer(1000);
      assert.ok(e.isWithinLimit('short result'));
    });

    it('returns false for large result', () => {
      const e = new ToolResultSizeEnforcer(10);
      assert.ok(!e.isWithinLimit('this is too long for limit'));
    });

    it('returns true for exactly limit size', () => {
      const e = new ToolResultSizeEnforcer(5);
      assert.ok(e.isWithinLimit('hello'));
    });
  });

  describe('enforce', () => {
    it('returns original when within limit', () => {
      const e = new ToolResultSizeEnforcer(1000);
      assert.equal(e.enforce('small'), 'small');
    });

    it('truncates when over limit', () => {
      const e = new ToolResultSizeEnforcer(10);
      const result = e.enforce('a'.repeat(100));
      assert.ok(result.length <= 10 + 100); // truncated + message
      assert.ok(result.includes('truncated') || result.length <= 10);
    });
  });

  describe('getOverageBytes', () => {
    it('returns 0 when within limit', () => {
      const e = new ToolResultSizeEnforcer(1000);
      assert.equal(e.getOverageBytes('hi'), 0);
    });

    it('returns overage amount', () => {
      const e = new ToolResultSizeEnforcer(5);
      assert.equal(e.getOverageBytes('hello world'), 6);
    });
  });

  describe('formatSizeInfo', () => {
    it('includes actual size', () => {
      const e = new ToolResultSizeEnforcer(1000);
      const info = e.formatSizeInfo('hello');
      assert.ok(info.includes('5') || info.includes('hello'));
    });
  });

  describe('getLimit', () => {
    it('returns configured limit', () => {
      const e = new ToolResultSizeEnforcer(5000);
      assert.equal(e.getLimit(), 5000);
    });
  });
});
