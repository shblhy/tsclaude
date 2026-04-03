import { describe, it, expect } from 'vitest';
import { parseFrontmatter, expandBraces, splitPathInFrontmatter } from './frontmatter';

describe('parseFrontmatter', () => {
  it('parses key-value frontmatter', () => {
    const md = `---\ntitle: Hello World\nauthor: Alice\n---\n# Content`;
    const { frontmatter, content } = parseFrontmatter(md);
    expect(frontmatter['title']).toBe('Hello World');
    expect(frontmatter['author']).toBe('Alice');
    expect(content.trim()).toBe('# Content');
  });

  it('strips surrounding quotes from values', () => {
    const md = `---\nkey: "quoted value"\n---\n`;
    const { frontmatter } = parseFrontmatter(md);
    expect(frontmatter['key']).toBe('quoted value');
  });

  it('returns empty frontmatter when no --- delimiter', () => {
    const md = `# Just markdown`;
    const { frontmatter, content } = parseFrontmatter(md);
    expect(frontmatter).toEqual({});
    expect(content).toBe(md);
  });
});

describe('expandBraces', () => {
  it('expands a single brace group', () => {
    expect(expandBraces('*.{ts,tsx}')).toEqual(['*.ts', '*.tsx']);
  });

  it('expands nested patterns', () => {
    const result = expandBraces('{a,b}/{c,d}');
    expect(result).toEqual(['a/c', 'a/d', 'b/c', 'b/d']);
  });

  it('returns original pattern when no braces', () => {
    expect(expandBraces('src/*.ts')).toEqual(['src/*.ts']);
  });
});

describe('splitPathInFrontmatter', () => {
  it('splits comma-separated paths', () => {
    expect(splitPathInFrontmatter('a.ts, b.ts, c.ts')).toEqual(['a.ts', 'b.ts', 'c.ts']);
  });

  it('does not split on commas inside braces', () => {
    const result = splitPathInFrontmatter('*.{ts,tsx}');
    expect(result).toEqual(['*.ts', '*.tsx']);
  });

  it('handles array input', () => {
    const result = splitPathInFrontmatter(['a.ts', 'b.ts']);
    expect(result).toEqual(['a.ts', 'b.ts']);
  });

  it('returns empty array for empty string', () => {
    expect(splitPathInFrontmatter('')).toEqual([]);
  });
});
