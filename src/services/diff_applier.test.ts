import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { DiffApplier } from './diff_applier.ts';
import type { DiffHunk } from './diff_applier.ts';

const hunk = (
  oldStart: number,
  oldCount: number,
  newStart: number,
  newCount: number,
  lines: string[],
): DiffHunk => ({ oldStart, oldCount, newStart, newCount, header: '', lines });

describe('DiffApplier.apply', () => {
  it('returns original when no hunks', () => {
    const result = DiffApplier.apply('hello\nworld', []);
    assert.equal(result.success, true);
    assert.equal(result.text, 'hello\nworld');
  });

  it('adds a line via hunk', () => {
    const original = 'line1\nline2\nline3';
    const h = hunk(2, 1, 2, 2, [' line2', '+inserted']);
    const result = DiffApplier.apply(original, [h]);
    assert.equal(result.success, true);
    assert.ok(result.text!.includes('inserted'));
  });

  it('removes a line via hunk', () => {
    const original = 'line1\nremove_me\nline3';
    const h = hunk(2, 1, 2, 0, ['-remove_me']);
    const result = DiffApplier.apply(original, [h]);
    assert.equal(result.success, true);
    assert.ok(!result.text!.includes('remove_me'));
  });

  it('replaces a line via hunk', () => {
    const original = 'aaa\nbbb\nccc';
    const h = hunk(2, 1, 2, 1, ['-bbb', '+BBB']);
    const result = DiffApplier.apply(original, [h]);
    assert.equal(result.success, true);
    assert.ok(result.text!.includes('BBB'));
    assert.ok(!result.text!.includes('bbb'));
  });

  it('handles empty original as new file creation', () => {
    const h = hunk(1, 0, 1, 2, ['+line1', '+line2']);
    const result = DiffApplier.apply('', [h]);
    assert.equal(result.success, true);
    assert.ok(result.text!.includes('line1'));
    assert.ok(result.text!.includes('line2'));
  });

  it('applies multiple hunks without offset errors', () => {
    const original = 'a\nb\nc\nd\ne';
    const h1 = hunk(1, 1, 1, 1, ['-a', '+A']);
    const h2 = hunk(4, 1, 4, 1, ['-d', '+D']);
    const result = DiffApplier.apply(original, [h1, h2]);
    assert.equal(result.success, true);
    assert.ok(result.text!.includes('A'));
    assert.ok(result.text!.includes('D'));
  });
});

describe('DiffApplier.affectedRange', () => {
  it('returns 0,0 for empty hunks', () => {
    const range = DiffApplier.affectedRange([]);
    assert.equal(range.startLine, 0);
    assert.equal(range.endLine, 0);
  });

  it('calculates range for single hunk', () => {
    const h = hunk(5, 3, 5, 3, []);
    const range = DiffApplier.affectedRange([h]);
    assert.equal(range.startLine, 5);
    assert.equal(range.endLine, 8); // 5 + 3
  });

  it('calculates range spanning multiple hunks', () => {
    const h1 = hunk(2, 2, 2, 2, []);
    const h2 = hunk(10, 3, 10, 3, []);
    const range = DiffApplier.affectedRange([h1, h2]);
    assert.equal(range.startLine, 2);
    assert.equal(range.endLine, 13); // 10 + 3
  });
});
