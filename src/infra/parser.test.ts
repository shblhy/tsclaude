import { describe, it, expect } from 'vitest';
import { Parser } from './parser';

describe('Parser', () => {
  it('should parse JSON', () => {
    const result = Parser.parseJSON('{"name":"John","age":30}');
    expect(result).toEqual({ name: 'John', age: 30 });
  });

  it('should return default for invalid JSON', () => {
    const result = Parser.parseJSON('invalid', { default: true });
    expect(result).toEqual({ default: true });
  });

  it('should parse query string', () => {
    const result = Parser.parseQueryString('name=John&age=30');
    expect(result).toEqual({ name: 'John', age: '30' });
  });

  it('should parse CSV', () => {
    const result = Parser.parseCSV('name,age\nJohn,30\nJane,25');
    expect(result.length).toBe(2);
    expect(result[0]).toEqual({ name: 'John', age: '30' });
  });

  it('should parse markdown', () => {
    const result = Parser.parseMarkdown('# Title\n**bold**');
    expect(result).toContain('<h1>Title</h1>');
    expect(result).toContain('<strong>bold</strong>');
  });

  it('should strip HTML', () => {
    const result = Parser.parseHTML('<div>Hello</div>');
    expect(result).toBe('Hello');
  });

  it('should parse number', () => {
    expect(Parser.parseNumber('123')).toBe(123);
    expect(Parser.parseNumber('12.34')).toBe(12.34);
    expect(Parser.parseNumber('invalid', 0)).toBe(0);
  });

  it('should parse boolean', () => {
    expect(Parser.parseBoolean('true')).toBe(true);
    expect(Parser.parseBoolean('1')).toBe(true);
    expect(Parser.parseBoolean('false')).toBe(false);
  });

  it('should parse date', () => {
    const result = Parser.parseDate('2024-01-15');
    expect(result).toBeInstanceOf(Date);
    expect(result?.getFullYear()).toBe(2024);
  });
});
