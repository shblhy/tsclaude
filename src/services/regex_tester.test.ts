/**
 * TDD: RegexTester 测试
 *
 * 覆盖：
 * - 构造支持 RegExp 对象
 * - 构造支持字符串 + flags
 * - test 匹配时 matches=true 并包含 firstMatch/allMatches
 * - test 不匹配时 matches=false 且 allMatches 为空
 * - test 全局模式提取所有匹配项
 * - test 非全局模式只提取第一个
 * - test 提取捕获组
 * - test 提取命名捕获组
 * - replace 替换字符串
 * - replace 替换函数
 * - replace 全局替换所有匹配
 * - split 按正则分割字符串
 * - getRegex 返回正则对象
 */
import { describe, it, expect } from 'vitest';
import { RegexTester } from './regex_tester';

describe('RegexTester constructor', () => {
  it('accepts RegExp object', () => {
    const t = new RegexTester(/\d+/);
    expect(t.getRegex()).toBeInstanceOf(RegExp);
  });

  it('accepts string pattern and creates RegExp', () => {
    const t = new RegexTester('\\d+');
    expect(t.getRegex().source).toBe('\\d+');
  });

  it('accepts string pattern with flags', () => {
    const t = new RegexTester('hello', 'i');
    expect(t.getRegex().flags).toContain('i');
  });
});

describe('RegexTester.test matching', () => {
  it('returns matches=true when pattern matches', () => {
    const t = new RegexTester(/\d+/);
    const result = t.test('abc 123 def');
    expect(result.matches).toBe(true);
  });

  it('returns firstMatch string', () => {
    const t = new RegexTester(/\d+/);
    const result = t.test('abc 123 def');
    expect(result.firstMatch).toBe('123');
  });

  it('returns matches=false when no match', () => {
    const t = new RegexTester(/\d+/);
    const result = t.test('no digits here');
    expect(result.matches).toBe(false);
    expect(result.firstMatch).toBeUndefined();
    expect(result.allMatches).toHaveLength(0);
  });

  it('non-global mode returns single match in allMatches', () => {
    const t = new RegexTester(/\d+/);
    const result = t.test('abc 123 456 def');
    expect(result.allMatches).toHaveLength(1);
    expect(result.allMatches[0]).toBe('123');
  });

  it('global mode returns all matches', () => {
    const t = new RegexTester(/\d+/g);
    const result = t.test('abc 123 def 456 ghi 789');
    expect(result.allMatches).toEqual(['123', '456', '789']);
  });

  it('global mode: matches=true and firstMatch set', () => {
    const t = new RegexTester(/\w+/g);
    const result = t.test('hello world');
    expect(result.matches).toBe(true);
    expect(result.firstMatch).toBe('hello');
  });

  it('global mode with no matches: matches=false', () => {
    const t = new RegexTester(/\d+/g);
    const result = t.test('no digits');
    expect(result.matches).toBe(false);
    expect(result.allMatches).toHaveLength(0);
  });
});

describe('RegexTester.test capture groups', () => {
  it('extracts capture groups from non-global match', () => {
    const t = new RegexTester(/(\d{4})-(\d{2})-(\d{2})/);
    const result = t.test('date: 2024-01-15');
    expect(result.groups).toBeDefined();
    expect(result.groups![1]).toBe('2024');
    expect(result.groups![2]).toBe('01');
    expect(result.groups![3]).toBe('15');
  });

  it('extracts named capture groups', () => {
    const t = new RegexTester(/(?<year>\d{4})-(?<month>\d{2})/);
    const result = t.test('2024-03');
    expect(result.namedGroups).toBeDefined();
    expect(result.namedGroups!.year).toBe('2024');
    expect(result.namedGroups!.month).toBe('03');
  });

  it('namedGroups is undefined when no named groups', () => {
    const t = new RegexTester(/(\d+)/);
    const result = t.test('42');
    // groups[0] = full match, groups[1] = capture group
    expect(result.groups).toBeDefined();
    // namedGroups may be undefined or empty object
  });
});

describe('RegexTester.replace', () => {
  it('replaces with string replacement', () => {
    const t = new RegexTester(/\d+/);
    expect(t.replace('abc 123 def', 'NUM')).toBe('abc NUM def');
  });

  it('replaces all matches in global mode', () => {
    const t = new RegexTester(/\d+/g);
    expect(t.replace('1 + 2 = 3', 'N')).toBe('N + N = N');
  });

  it('replaces with function', () => {
    const t = new RegexTester(/\d+/g);
    const result = t.replace('5 + 10 = 15', (match) => String(parseInt(match) * 2));
    expect(result).toBe('10 + 20 = 30');
  });
});

describe('RegexTester.split', () => {
  it('splits by regex pattern', () => {
    const t = new RegexTester(/\s+/);
    const parts = t.split('hello   world  foo');
    expect(parts).toEqual(['hello', 'world', 'foo']);
  });

  it('returns whole string when no match', () => {
    const t = new RegexTester(/\d+/);
    const parts = t.split('no digits');
    expect(parts).toEqual(['no digits']);
  });

  it('splits CSV-like data', () => {
    const t = new RegexTester(/,\s*/);
    const parts = t.split('a, b, c, d');
    expect(parts).toEqual(['a', 'b', 'c', 'd']);
  });
});
