import { describe, it, expect } from 'vitest';
import {
  generateSessionTitle,
  extractKeywords,
  truncateToWords,
} from './session_namer.js';

describe('SessionNamer', () => {
  describe('generateSessionTitle', () => {
    it('returns null for empty string', () => {
      expect(generateSessionTitle('')).toBeNull();
    });

    it('returns null for whitespace-only string', () => {
      expect(generateSessionTitle('   ')).toBeNull();
    });

    it('generates title from short English message', () => {
      const title = generateSessionTitle('How do I sort a list in Python?');
      expect(title).not.toBeNull();
      expect(title!.length).toBeGreaterThan(0);
    });

    it('capitalizes first letter of English title', () => {
      const title = generateSessionTitle('write a function to sort numbers');
      expect(title).not.toBeNull();
      expect(title![0]).toBe(title![0].toUpperCase());
    });

    it('strips markdown code blocks from message', () => {
      const title = generateSessionTitle('```python\nprint("hello")\n```\nWrite a Python function');
      expect(title).not.toBeNull();
      expect(title).not.toContain('```');
    });

    it('strips slash commands from message', () => {
      const title = generateSessionTitle('/help write documentation for my code');
      expect(title).not.toBeNull();
      expect(title).not.toContain('/help');
    });

    it('strips URLs from message', () => {
      const title = generateSessionTitle('visit https://example.com for docs');
      expect(title).not.toBeNull();
      expect(title).not.toContain('https://');
    });

    it('respects maxWords option', () => {
      const title = generateSessionTitle('write a complete sorting algorithm with error handling', { maxWords: 3 });
      expect(title).not.toBeNull();
      const words = title!.split(' ').length;
      expect(words).toBeLessThanOrEqual(3);
    });

    it('respects maxLength option', () => {
      const title = generateSessionTitle('implement a very long feature description that exceeds the limit', { maxLength: 20 });
      expect(title).not.toBeNull();
      expect(title!.length).toBeLessThanOrEqual(20);
    });

    it('handles Chinese text by character truncation', () => {
      const title = generateSessionTitle('如何用Python实现排序算法？');
      expect(title).not.toBeNull();
      expect(title!.length).toBeGreaterThan(0);
    });

    it('truncates Chinese at punctuation when possible', () => {
      const title = generateSessionTitle('如何实现排序算法。后面还有更多内容需要处理', { maxLength: 60 });
      expect(title).not.toBeNull();
      // Should stop at 。
      expect(title).not.toContain('后面还有');
    });

    it('defaults maxWords to 7 for English', () => {
      const title = generateSessionTitle('one two three four five six seven eight nine ten');
      expect(title).not.toBeNull();
      // Should not be more than 7 words
      expect(title!.split(' ').length).toBeLessThanOrEqual(7);
    });
  });

  describe('extractKeywords', () => {
    it('returns lowercase keywords', () => {
      const keywords = extractKeywords('Hello World');
      expect(keywords.every(k => k === k.toLowerCase())).toBe(true);
    });

    it('filters out stop words', () => {
      const keywords = extractKeywords('how to write a function');
      expect(keywords).not.toContain('how');
      expect(keywords).not.toContain('to');
      expect(keywords).not.toContain('a');
    });

    it('filters short words (< 2 chars)', () => {
      const keywords = extractKeywords('a b c hello world');
      expect(keywords).not.toContain('a');
      expect(keywords).not.toContain('b');
      expect(keywords).not.toContain('c');
    });

    it('keeps meaningful words', () => {
      const keywords = extractKeywords('implement sorting algorithm');
      expect(keywords).toContain('implement');
      expect(keywords).toContain('sorting');
      expect(keywords).toContain('algorithm');
    });

    it('removes special characters', () => {
      const keywords = extractKeywords('hello, world! foo?');
      expect(keywords.every(k => /^[a-z0-9]+$/.test(k))).toBe(true);
    });

    it('returns empty array for all stop words', () => {
      const keywords = extractKeywords('the a an is are');
      expect(keywords).toEqual([]);
    });
  });

  describe('truncateToWords', () => {
    it('returns unchanged text when within word limit', () => {
      expect(truncateToWords('hello world', 5)).toBe('hello world');
    });

    it('truncates to maxWords', () => {
      const result = truncateToWords('one two three four five', 3);
      expect(result).toBe('one two three');
    });

    it('handles exactly maxWords', () => {
      const result = truncateToWords('one two three', 3);
      expect(result).toBe('one two three');
    });

    it('handles single word', () => {
      expect(truncateToWords('hello', 3)).toBe('hello');
    });
  });
});
