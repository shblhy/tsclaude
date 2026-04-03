import { describe, it, expect } from 'vitest';
import {
  generateWordSlug,
  generateShortWordSlug,
  ADJECTIVES,
  VERBS,
  NOUNS,
} from './word_slug';

describe('word lists', () => {
  it('ADJECTIVES-non-empty', () => {
    expect(ADJECTIVES.length).toBeGreaterThan(0);
  });
  it('VERBS-non-empty', () => {
    expect(VERBS.length).toBeGreaterThan(0);
  });
  it('NOUNS-non-empty', () => {
    expect(NOUNS.length).toBeGreaterThan(0);
  });
  it('all-lowercase', () => {
    for (const adj of ADJECTIVES) {
      expect(adj).toBe(adj.toLowerCase());
    }
  });
});

describe('generateWordSlug', () => {
  it('returns-string', () => {
    expect(typeof generateWordSlug()).toBe('string');
  });
  it('has-two-hyphens', () => {
    const slug = generateWordSlug();
    const parts = slug.split('-');
    expect(parts.length).toBe(3);
  });
  it('adjective-verb-noun-format', () => {
    const slug = generateWordSlug();
    const [adj, verb, noun] = slug.split('-');
    // Each part should be in its respective list
    expect(ADJECTIVES).toContain(adj as any);
    expect(VERBS).toContain(verb as any);
    expect(NOUNS).toContain(noun as any);
  });
  it('generates-unique-slugs', () => {
    const slugs = new Set(Array.from({ length: 10 }, () => generateWordSlug()));
    expect(slugs.size).toBeGreaterThan(1);
  });
});

describe('generateShortWordSlug', () => {
  it('returns-string', () => {
    expect(typeof generateShortWordSlug()).toBe('string');
  });
  it('has-one-hyphen', () => {
    const slug = generateShortWordSlug();
    const parts = slug.split('-');
    expect(parts.length).toBe(2);
  });
  it('adjective-noun-format', () => {
    const slug = generateShortWordSlug();
    const [adj, noun] = slug.split('-');
    expect(ADJECTIVES).toContain(adj as any);
    expect(NOUNS).toContain(noun as any);
  });
  it('unique-slugs', () => {
    const slugs = new Set(Array.from({ length: 10 }, () => generateShortWordSlug()));
    expect(slugs.size).toBeGreaterThan(1);
  });
});
