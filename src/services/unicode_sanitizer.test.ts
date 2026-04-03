/**
 * TDD: UnicodeSanitizer 测试
 *
 * 覆盖：
 * - partiallySanitizeUnicode 正常文本原样返回
 * - 零宽空格 \u200B 被移除
 * - BOM \uFEFF 被移除
 * - LTR/RTL 方向格式化字符 \u202E 被移除
 * - BMP 私有使用区字符被移除
 * - NFKC 规范化组合字符
 * - recursivelySanitizeUnicode 处理字符串
 * - recursivelySanitizeUnicode 处理嵌套数组
 * - recursivelySanitizeUnicode 处理对象（含键和值）
 * - recursivelySanitizeUnicode 原始值原样返回
 */
import { describe, it, expect } from 'vitest';
import { partiallySanitizeUnicode, recursivelySanitizeUnicode } from './unicode_sanitizer';

describe('partiallySanitizeUnicode', () => {
  it('returns normal text unchanged', () => {
    expect(partiallySanitizeUnicode('Hello, World!')).toBe('Hello, World!');
  });

  it('removes zero-width space U+200B', () => {
    const input = 'hel\u200Blo';
    expect(partiallySanitizeUnicode(input)).toBe('hello');
  });

  it('removes BOM U+FEFF', () => {
    const input = '\uFEFFHello';
    expect(partiallySanitizeUnicode(input)).toBe('Hello');
  });

  it('removes RTL override character U+202E', () => {
    const input = 'text\u202Emore';
    expect(partiallySanitizeUnicode(input)).toBe('textmore');
  });

  it('removes LTR mark U+200E', () => {
    const input = 'abc\u200Edef';
    expect(partiallySanitizeUnicode(input)).toBe('abcdef');
  });

  it('removes BMP private use area character', () => {
    const input = 'test\uE000data';
    expect(partiallySanitizeUnicode(input)).toBe('testdata');
  });

  it('removes directional isolation U+2066', () => {
    const input = 'safe\u2066unsafe\u2069end';
    expect(partiallySanitizeUnicode(input)).toBe('safeunsafeend');
  });

  it('NFKC normalizes composed characters', () => {
    // fi ligature U+FB01 -> fi
    const input = '\uFB01le';
    const result = partiallySanitizeUnicode(input);
    expect(result).toBe('file');
  });

  it('handles empty string', () => {
    expect(partiallySanitizeUnicode('')).toBe('');
  });

  it('handles multiple dangerous chars in one string', () => {
    const input = '\uFEFF\u200BHello\u202E\uE001';
    const result = partiallySanitizeUnicode(input);
    expect(result).toBe('Hello');
  });
});

describe('recursivelySanitizeUnicode', () => {
  it('sanitizes a plain string', () => {
    const result = recursivelySanitizeUnicode('hello\u200Bworld');
    expect(result).toBe('helloworld');
  });

  it('returns number unchanged', () => {
    expect(recursivelySanitizeUnicode(42 as any)).toBe(42);
  });

  it('returns boolean unchanged', () => {
    expect(recursivelySanitizeUnicode(true as any)).toBe(true);
  });

  it('returns null unchanged', () => {
    expect(recursivelySanitizeUnicode(null as any)).toBeNull();
  });

  it('sanitizes strings in array', () => {
    const result = recursivelySanitizeUnicode(['a\u200B', 'b\uFEFF']);
    expect(result).toEqual(['a', 'b']);
  });

  it('sanitizes nested arrays', () => {
    const result = recursivelySanitizeUnicode([['nested\u200B']]);
    expect(result).toEqual([['nested']]);
  });

  it('sanitizes object values', () => {
    const result = recursivelySanitizeUnicode({ key: 'val\u200B' });
    expect((result as any).key).toBe('val');
  });

  it('sanitizes object keys', () => {
    const result = recursivelySanitizeUnicode({ ['key\u200B']: 'value' });
    expect(Object.keys(result as any)).toContain('key');
  });

  it('handles deeply nested object', () => {
    const input = { a: { b: { c: 'deep\uFEFF' } } };
    const result = recursivelySanitizeUnicode(input) as any;
    expect(result.a.b.c).toBe('deep');
  });

  it('handles mixed array of numbers and strings', () => {
    const result = recursivelySanitizeUnicode([1, 'hello\u200B', 2]);
    expect(result).toEqual([1, 'hello', 2]);
  });
});
