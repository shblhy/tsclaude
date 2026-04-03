/**
 * Tests for DiffPatchApplier
 */
import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { DiffPatchApplier } from './diff_patch_applier.js';

describe('DiffPatchApplier', () => {
  describe('apply', () => {
    it('returns original when no changes', () => {
      const a = new DiffPatchApplier();
      const result = a.apply('hello world', []);
      assert.equal(result, 'hello world');
    });

    it('replaces text at specified range', () => {
      const a = new DiffPatchApplier();
      const result = a.apply('hello world', [
        { start: 6, end: 11, replacement: 'there' },
      ]);
      assert.equal(result, 'hello there');
    });

    it('inserts text when start equals end', () => {
      const a = new DiffPatchApplier();
      const result = a.apply('helloworld', [
        { start: 5, end: 5, replacement: ' ' },
      ]);
      assert.equal(result, 'hello world');
    });

    it('deletes text when replacement is empty', () => {
      const a = new DiffPatchApplier();
      const result = a.apply('hello world', [
        { start: 5, end: 11, replacement: '' },
      ]);
      assert.equal(result, 'hello');
    });

    it('applies multiple non-overlapping patches', () => {
      const a = new DiffPatchApplier();
      const result = a.apply('aXbYc', [
        { start: 1, end: 2, replacement: '-' },
        { start: 3, end: 4, replacement: '+' },
      ]);
      assert.equal(result, 'a-b+c');
    });

    it('throws on overlapping patches', () => {
      const a = new DiffPatchApplier();
      assert.throws(() => {
        a.apply('hello world', [
          { start: 0, end: 5, replacement: 'hi' },
          { start: 3, end: 8, replacement: 'there' },
        ]);
      }, /overlap/i);
    });
  });

  describe('validate', () => {
    it('returns true for valid non-overlapping patches', () => {
      const a = new DiffPatchApplier();
      const valid = a.validate('hello world', [
        { start: 0, end: 5, replacement: 'hi' },
      ]);
      assert.equal(valid, true);
    });

    it('returns false for out-of-bounds patch', () => {
      const a = new DiffPatchApplier();
      const valid = a.validate('hi', [
        { start: 0, end: 100, replacement: 'hello' },
      ]);
      assert.equal(valid, false);
    });

    it('returns false for overlapping patches', () => {
      const a = new DiffPatchApplier();
      const valid = a.validate('hello world', [
        { start: 0, end: 5, replacement: 'hi' },
        { start: 3, end: 8, replacement: 'there' },
      ]);
      assert.equal(valid, false);
    });

    it('returns false for negative start', () => {
      const a = new DiffPatchApplier();
      assert.equal(a.validate('hello', [{ start: -1, end: 2, replacement: 'x' }]), false);
    });
  });
});
