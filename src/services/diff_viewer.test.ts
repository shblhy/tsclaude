/**
 * DiffViewer / computeLineDiff 单元测试
 * TDD: 先写测试
 *
 * 内联差异查看器：行级 LCS diff、格式化输出
 */
import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { computeLineDiff, DiffViewer } from './diff_viewer.js';

describe('computeLineDiff', () => {
  describe('empty inputs', () => {
    it('returns empty diff for identical empty texts', () => {
      const result = computeLineDiff('', '');
      assert.equal(result.lines.length, 0);
      assert.equal(result.stats.addedLines, 0);
      assert.equal(result.stats.removedLines, 0);
    });

    it('detects all lines added when old is empty', () => {
      const result = computeLineDiff('', 'line1\nline2');
      assert.equal(result.stats.addedLines, 2);
      assert.equal(result.stats.removedLines, 0);
    });

    it('detects all lines removed when new is empty', () => {
      const result = computeLineDiff('line1\nline2', '');
      assert.equal(result.stats.removedLines, 2);
      assert.equal(result.stats.addedLines, 0);
    });
  });

  describe('equal texts', () => {
    it('reports all lines as equal for identical texts', () => {
      const text = 'hello\nworld\nfoo';
      const result = computeLineDiff(text, text);
      assert.equal(result.stats.equalLines, 3);
      assert.equal(result.stats.addedLines, 0);
      assert.equal(result.stats.removedLines, 0);
    });
  });

  describe('modifications', () => {
    it('detects single line change', () => {
      const result = computeLineDiff('hello\nworld', 'hello\nearth');
      assert.equal(result.stats.addedLines, 1);
      assert.equal(result.stats.removedLines, 1);
      assert.equal(result.stats.equalLines, 1);
    });

    it('assigns correct line numbers to added lines', () => {
      const result = computeLineDiff('a\nb', 'a\nc\nb');
      const added = result.lines.filter((l) => l.type === 'added');
      assert.equal(added.length, 1);
      assert.equal(added[0].content, 'c');
      assert.equal(added[0].newLineNo, 2);
    });

    it('assigns correct line numbers to removed lines', () => {
      const result = computeLineDiff('a\nb\nc', 'a\nc');
      const removed = result.lines.filter((l) => l.type === 'removed');
      assert.equal(removed.length, 1);
      assert.equal(removed[0].content, 'b');
      assert.equal(removed[0].oldLineNo, 2);
    });
  });
});

describe('DiffViewer', () => {
  describe('format - no changes', () => {
    it('returns context lines when texts are equal', () => {
      const viewer = new DiffViewer({ contextLines: Infinity });
      const output = viewer.format('hello\nworld', 'hello\nworld');
      assert.ok(output.includes('hello'));
      assert.ok(output.includes('world'));
      assert.ok(!output.includes('+'));
      assert.ok(!output.includes('-'));
    });
  });

  describe('format - with changes', () => {
    it('prefixes added lines with +', () => {
      const viewer = new DiffViewer({ contextLines: 0 });
      const output = viewer.format('a', 'b');
      assert.ok(output.includes('+ b'));
      assert.ok(output.includes('- a'));
    });

    it('shows context lines around changes', () => {
      const viewer = new DiffViewer({ contextLines: 1 });
      const old = 'line1\nline2\nline3\nline4\nline5';
      const next = 'line1\nline2\nCHANGED\nline4\nline5';
      const output = viewer.format(old, next);
      assert.ok(output.includes('+ CHANGED'));
      assert.ok(output.includes('- line3'));
      assert.ok(output.includes('line2')); // context before
      assert.ok(output.includes('line4')); // context after
    });
  });

  describe('format - showLineNumbers', () => {
    it('includes line numbers in output', () => {
      const viewer = new DiffViewer({ contextLines: Infinity, showLineNumbers: true });
      const output = viewer.format('a\nb', 'a\nc');
      assert.ok(output.includes('1'));
    });
  });
});
