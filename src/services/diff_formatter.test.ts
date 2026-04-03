/**
 * DiffFormatter TDD 测试
 * 文本差异格式化：format/formatCompact/stats/formatSummary
 */
import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { DiffFormatter } from './diff_formatter.js';

describe('DiffFormatter.format', () => {
  it('returns "(无变化)" for identical strings', () => {
    assert.equal(DiffFormatter.format('hello', 'hello'), '(无变化)');
  });

  it('shows additions with "+" prefix', () => {
    const result = DiffFormatter.format('a\nb', 'a\nb\nc');
    assert.ok(result.includes('+ c'));
  });

  it('shows deletions with "-" prefix', () => {
    const result = DiffFormatter.format('a\nb\nc', 'a\nb');
    assert.ok(result.includes('- c'));
  });

  it('shows unchanged lines with "  " prefix', () => {
    const result = DiffFormatter.format('a\nb', 'a\nc');
    assert.ok(result.includes('  a'));
  });

  it('handles empty old string', () => {
    const result = DiffFormatter.format('', 'new line');
    assert.ok(result.includes('+ new line'));
  });

  it('handles empty new string', () => {
    const result = DiffFormatter.format('old line', '');
    assert.ok(result.includes('- old line'));
  });
});

describe('DiffFormatter.formatCompact', () => {
  it('returns "(无变化)" for identical strings', () => {
    assert.equal(DiffFormatter.formatCompact('x', 'x'), '(无变化)');
  });

  it('only includes changed lines (no "same" lines)', () => {
    const result = DiffFormatter.formatCompact('a\nb\nc', 'a\nB\nc');
    const lines = result.split('\n');
    // No unchanged lines should be present
    const unchangedLines = lines.filter(l => l.startsWith('  '));
    assert.equal(unchangedLines.length, 0);
  });

  it('includes additions and deletions', () => {
    const result = DiffFormatter.formatCompact('old', 'new');
    assert.ok(result.includes('-') || result.includes('+'));
  });
});

describe('DiffFormatter.stats', () => {
  it('returns all unchanged for identical strings', () => {
    const s = DiffFormatter.stats('a\nb', 'a\nb');
    assert.equal(s.additions, 0);
    assert.equal(s.deletions, 0);
    assert.ok(s.unchanged > 0);
  });

  it('counts additions correctly', () => {
    const s = DiffFormatter.stats('a', 'a\nb\nc');
    assert.ok(s.additions >= 2);
  });

  it('counts deletions correctly', () => {
    const s = DiffFormatter.stats('a\nb\nc', 'a');
    assert.ok(s.deletions >= 2);
  });

  it('additions and deletions are non-negative', () => {
    const s = DiffFormatter.stats('hello world', 'hello earth');
    assert.ok(s.additions >= 0);
    assert.ok(s.deletions >= 0);
    assert.ok(s.unchanged >= 0);
  });
});

describe('DiffFormatter.formatSummary', () => {
  it('returns "无变化" for identical strings', () => {
    const s = DiffFormatter.formatSummary('x', 'x');
    assert.ok(s.includes('无变化'));
  });

  it('includes + count for additions', () => {
    const s = DiffFormatter.formatSummary('', 'new line');
    assert.ok(s.includes('+'));
  });

  it('includes - count for deletions', () => {
    const s = DiffFormatter.formatSummary('old line', '');
    assert.ok(s.includes('-'));
  });

  it('includes both + and - for mixed changes', () => {
    const s = DiffFormatter.formatSummary('line1\nline2', 'line1\nline3');
    assert.ok(s.includes('+'));
    assert.ok(s.includes('-'));
  });
});
