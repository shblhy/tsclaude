import { describe, it, expect } from 'vitest';
import {
  escapeRegExp,
  capitalize,
  plural,
  firstLineOf,
  countCharInString,
  normalizeFullWidthDigits,
  normalizeFullWidthSpace,
  safeJoinLines,
  EndTruncatingAccumulator,
  truncateToLines,
} from './string_utils';

describe('escapeRegExp', () => {
  it('no-special-chars', () => {
    expect(escapeRegExp('hello')).toBe('hello');
  });
  it('escapes-dot', () => {
    expect(escapeRegExp('a.b')).toBe('a\\.b');
  });
  it('escapes-star', () => {
    expect(escapeRegExp('a*b')).toBe('a\\*b');
  });
  it('escapes-brackets', () => {
    expect(escapeRegExp('[test]')).toBe('\\[test\\]');
  });
  it('makes-safe-regex', () => {
    const pattern = escapeRegExp('a.b+c');
    const re = new RegExp(pattern);
    expect(re.test('a.b+c')).toBe(true);
    expect(re.test('aXb+c')).toBe(false);
  });
});

describe('capitalize', () => {
  it('first-letter-upper', () => {
    expect(capitalize('hello')).toBe('Hello');
  });
  it('already-capitalized', () => {
    expect(capitalize('Hello')).toBe('Hello');
  });
  it('preserves-rest', () => {
    expect(capitalize('hELLO')).toBe('HELLO');
  });
  it('empty-string', () => {
    expect(capitalize('')).toBe('');
  });
});

describe('plural', () => {
  it('singular', () => {
    expect(plural(1, 'file')).toBe('file');
  });
  it('plural-adds-s', () => {
    expect(plural(2, 'file')).toBe('files');
  });
  it('zero-is-plural', () => {
    expect(plural(0, 'file')).toBe('files');
  });
  it('custom-plural', () => {
    expect(plural(2, 'entry', 'entries')).toBe('entries');
  });
  it('custom-singular', () => {
    expect(plural(1, 'entry', 'entries')).toBe('entry');
  });
});

describe('firstLineOf', () => {
  it('single-line', () => {
    expect(firstLineOf('hello')).toBe('hello');
  });
  it('multi-line', () => {
    expect(firstLineOf('hello\nworld')).toBe('hello');
  });
  it('empty', () => {
    expect(firstLineOf('')).toBe('');
  });
});

describe('countCharInString', () => {
  it('no-occurrences', () => {
    expect(countCharInString('hello', 'z')).toBe(0);
  });
  it('one-occurrence', () => {
    expect(countCharInString('hello', 'l')).toBe(2);
  });
  it('all-same', () => {
    expect(countCharInString('aaa', 'a')).toBe(3);
  });
  it('with-start', () => {
    expect(countCharInString('hello', 'l', 3)).toBe(1);
  });
});

describe('normalizeFullWidthDigits', () => {
  it('converts-full-width', () => {
    expect(normalizeFullWidthDigits('１２３')).toBe('123');
  });
  it('keeps-half-width', () => {
    expect(normalizeFullWidthDigits('123')).toBe('123');
  });
  it('mixed', () => {
    expect(normalizeFullWidthDigits('１2３')).toBe('123');
  });
});

describe('normalizeFullWidthSpace', () => {
  it('converts-ideographic-space', () => {
    expect(normalizeFullWidthSpace('\u3000hello')).toBe(' hello');
  });
  it('keeps-regular-space', () => {
    expect(normalizeFullWidthSpace(' hello')).toBe(' hello');
  });
});

describe('safeJoinLines', () => {
  it('joins-with-delimiter', () => {
    expect(safeJoinLines(['a', 'b', 'c'])).toBe('a,b,c');
  });
  it('custom-delimiter', () => {
    expect(safeJoinLines(['a', 'b'], ' | ')).toBe('a | b');
  });
  it('empty-array', () => {
    expect(safeJoinLines([])).toBe('');
  });
  it('truncates-at-max', () => {
    const result = safeJoinLines(['hello', 'world'], ',', 8);
    expect(result).toContain('...[truncated]');
  });
});

describe('EndTruncatingAccumulator', () => {
  it('appends-normally', () => {
    const a = new EndTruncatingAccumulator(100);
    a.append('hello');
    expect(a.toString()).toBe('hello');
  });
  it('truncates-at-max', () => {
    const a = new EndTruncatingAccumulator(5);
    a.append('hello world');
    expect(a.truncated).toBe(true);
    expect(a.toString()).toContain('truncated');
  });
  it('clear-resets', () => {
    const a = new EndTruncatingAccumulator(100);
    a.append('data');
    a.clear();
    expect(a.toString()).toBe('');
    expect(a.truncated).toBe(false);
  });
  it('length-tracks-content', () => {
    const a = new EndTruncatingAccumulator(100);
    a.append('hello');
    expect(a.length).toBe(5);
  });
});

describe('truncateToLines', () => {
  it('no-truncation-needed', () => {
    expect(truncateToLines('a\nb\nc', 3)).toBe('a\nb\nc');
  });
  it('truncates-and-adds-ellipsis', () => {
    const result = truncateToLines('a\nb\nc\nd', 2);
    expect(result).toContain('a\nb');
    expect(result).toContain('\u2026');
  });
  it('single-line', () => {
    expect(truncateToLines('hello', 5)).toBe('hello');
  });
});
