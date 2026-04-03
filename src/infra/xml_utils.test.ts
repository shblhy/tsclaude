import { describe, it, expect } from 'vitest';
import { escapeXml, escapeXmlAttr } from './xml_utils';

describe('escapeXml', () => {
  it('no-special-chars-unchanged', () => {
    expect(escapeXml('hello world')).toBe('hello world');
  });
  it('ampersand-escaped', () => {
    expect(escapeXml('a & b')).toBe('a &amp; b');
  });
  it('less-than-escaped', () => {
    expect(escapeXml('a < b')).toBe('a &lt; b');
  });
  it('greater-than-escaped', () => {
    expect(escapeXml('a > b')).toBe('a &gt; b');
  });
  it('all-special-chars', () => {
    expect(escapeXml('<a & b>')).toBe('&lt;a &amp; b&gt;');
  });
  it('empty-string', () => {
    expect(escapeXml('')).toBe('');
  });
  it('quotes-not-escaped', () => {
    // escapeXml should NOT escape quotes (only for tag content)
    expect(escapeXml('"hello"')).toBe('"hello"');
    expect(escapeXml("'hello'")).toBe("'hello'");
  });
  it('safe-for-tag-content', () => {
    // The result should be safe to embed in <tag>...</tag>
    const result = escapeXml('<script>alert("xss")</script>');
    expect(result).not.toContain('<');
    expect(result).not.toContain('>');
  });
});

describe('escapeXmlAttr', () => {
  it('no-special-chars-unchanged', () => {
    expect(escapeXmlAttr('hello')).toBe('hello');
  });
  it('escapes-amp', () => {
    expect(escapeXmlAttr('a & b')).toBe('a &amp; b');
  });
  it('escapes-double-quote', () => {
    expect(escapeXmlAttr('"hello"')).toBe('&quot;hello&quot;');
  });
  it('escapes-single-quote', () => {
    expect(escapeXmlAttr("it's")).toBe('it&apos;s');
  });
  it('escapes-lt-gt', () => {
    expect(escapeXmlAttr('<value>')).toBe('&lt;value&gt;');
  });
  it('all-special', () => {
    const result = escapeXmlAttr('<a & "b" \'c\'>');
    expect(result).not.toContain('<');
    expect(result).not.toContain('>');
    expect(result).not.toContain('"');
    expect(result).not.toContain("'");
    // The & in the original is escaped to &amp; - result should contain &amp; not bare &
    expect(result).toContain('&amp;');
  });
});
