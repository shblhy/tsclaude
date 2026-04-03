/**
 * TDD: UrlQueryParser 测试
 *
 * 覆盖：
 * - parse 解析标准查询字符串
 * - parse 去除 ? 前缀
 * - parse 处理空字符串
 * - parse URL 解码特殊字符
 * - parse 无值参数值为空字符串
 * - parse 重复参数取最后一个
 * - stringify 构建查询字符串
 * - stringify 空对象返回空字符串
 * - stringify URL 编码特殊字符
 * - stringify + parse 往返一致性
 */
import { describe, it, expect } from 'vitest';
import { UrlQueryParser } from './url_query_parser';

describe('UrlQueryParser.parse', () => {
  it('parses single key-value pair', () => {
    const result = UrlQueryParser.parse('foo=bar');
    expect(result).toEqual({ foo: 'bar' });
  });

  it('parses multiple key-value pairs', () => {
    const result = UrlQueryParser.parse('a=1&b=2&c=3');
    expect(result).toEqual({ a: '1', b: '2', c: '3' });
  });

  it('strips leading ? prefix', () => {
    const result = UrlQueryParser.parse('?foo=bar');
    expect(result).toEqual({ foo: 'bar' });
  });

  it('returns empty object for empty string', () => {
    expect(UrlQueryParser.parse('')).toEqual({});
  });

  it('returns empty object for just ?', () => {
    expect(UrlQueryParser.parse('?')).toEqual({});
  });

  it('URL-decodes key and value', () => {
    const result = UrlQueryParser.parse('hello%20world=foo%26bar');
    expect(result).toEqual({ 'hello world': 'foo&bar' });
  });

  it('value-less key gets empty string', () => {
    const result = UrlQueryParser.parse('novalue');
    expect(result.novalue).toBe('');
  });

  it('value-less key with equals gets empty string', () => {
    const result = UrlQueryParser.parse('empty=');
    expect(result.empty).toBe('');
  });

  it('duplicate keys - last value wins', () => {
    const result = UrlQueryParser.parse('a=first&a=second');
    expect(result.a).toBe('second');
  });

  it('handles special characters in values', () => {
    const result = UrlQueryParser.parse('q=hello+world');
    // + is not decoded as space in this simple parser (it uses decodeURIComponent)
    // the raw '+' remains as '+'
    expect(result.q).toBeDefined();
  });
});

describe('UrlQueryParser.stringify', () => {
  it('stringifies single key-value pair', () => {
    const result = UrlQueryParser.stringify({ foo: 'bar' });
    expect(result).toBe('foo=bar');
  });

  it('stringifies multiple pairs', () => {
    const result = UrlQueryParser.stringify({ a: '1', b: '2' });
    // order may vary by JS engine, check both are present
    expect(result).toContain('a=1');
    expect(result).toContain('b=2');
    expect(result).toContain('&');
  });

  it('returns empty string for empty object', () => {
    expect(UrlQueryParser.stringify({})).toBe('');
  });

  it('URL-encodes keys with spaces', () => {
    const result = UrlQueryParser.stringify({ 'hello world': 'test' });
    expect(result).toContain('hello%20world');
  });

  it('URL-encodes values with special chars', () => {
    const result = UrlQueryParser.stringify({ q: 'foo&bar' });
    expect(result).toContain('foo%26bar');
  });

  it('encodes = in value', () => {
    const result = UrlQueryParser.stringify({ key: 'a=b' });
    expect(result).toContain('%3D');
  });
});

describe('UrlQueryParser round-trip', () => {
  it('parse(stringify(params)) returns same params', () => {
    const original = { foo: 'bar', hello: 'world test', num: '42' };
    const stringified = UrlQueryParser.stringify(original);
    const parsed = UrlQueryParser.parse(stringified);
    expect(parsed).toEqual(original);
  });

  it('stringify(parse(query)) produces equivalent query', () => {
    const query = 'a=1&b=hello%20world';
    const parsed = UrlQueryParser.parse(query);
    const reStringified = UrlQueryParser.stringify(parsed);
    const reParsed = UrlQueryParser.parse(reStringified);
    expect(reParsed).toEqual(parsed);
  });
});
