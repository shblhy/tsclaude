/**
 * Tests for LineRangeSelector
 */
import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { LineRangeSelector } from './line_range_selector.js';

describe('LineRangeSelector', () => {
  const text = 'line1\nline2\nline3\nline4\nline5';

  describe('select', () => {
    it('returns all lines when range is full', () => {
      const s = new LineRangeSelector();
      const result = s.select(text, 1, 5);
      assert.equal(result, text);
    });

    it('returns single line', () => {
      const s = new LineRangeSelector();
      assert.equal(s.select(text, 2, 2), 'line2');
    });

    it('returns subset of lines', () => {
      const s = new LineRangeSelector();
      assert.equal(s.select(text, 2, 4), 'line2\nline3\nline4');
    });

    it('clamps start to 1', () => {
      const s = new LineRangeSelector();
      assert.equal(s.select(text, -5, 2), 'line1\nline2');
    });

    it('clamps end to last line', () => {
      const s = new LineRangeSelector();
      assert.equal(s.select(text, 4, 100), 'line4\nline5');
    });

    it('returns empty string for empty text', () => {
      const s = new LineRangeSelector();
      assert.equal(s.select('', 1, 5), '');
    });

    it('returns empty when start > end', () => {
      const s = new LineRangeSelector();
      assert.equal(s.select(text, 3, 1), '');
    });
  });

  describe('getLineCount', () => {
    it('returns 0 for empty string', () => {
      const s = new LineRangeSelector();
      assert.equal(s.getLineCount(''), 0);
    });
    it('returns 1 for single line', () => {
      const s = new LineRangeSelector();
      assert.equal(s.getLineCount('hello'), 1);
    });
    it('returns correct count', () => {
      const s = new LineRangeSelector();
      assert.equal(s.getLineCount(text), 5);
    });
  });

  describe('selectWithNumbers', () => {
    it('prepends line numbers', () => {
      const s = new LineRangeSelector();
      const result = s.selectWithNumbers(text, 1, 2);
      assert.ok(result.includes('1: line1'));
      assert.ok(result.includes('2: line2'));
    });
    it('uses correct line numbers for subset', () => {
      const s = new LineRangeSelector();
      const result = s.selectWithNumbers(text, 3, 4);
      assert.ok(result.startsWith('3: line3'));
    });
  });
});
