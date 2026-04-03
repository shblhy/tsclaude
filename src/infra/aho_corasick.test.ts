import { describe, it } from 'node:test';
import assert from 'node:assert';
import { AhoCorasick } from './aho_corasick';

describe('AhoCorasick', () => {
  it('should find single pattern', () => {
    const ac = new AhoCorasick(['hello']);
    const results = ac.search('hello world');

    assert.strictEqual(results.length, 1);
    assert.strictEqual(results[0].pattern, 'hello');
    assert.strictEqual(results[0].position, 0);
  });

  it('should find multiple patterns', () => {
    const ac = new AhoCorasick(['he', 'she', 'his', 'hers']);
    const results = ac.search('ushers');

    assert.strictEqual(results.length, 3);
    assert.strictEqual(results.some(r => r.pattern === 'she'), true);
    assert.strictEqual(results.some(r => r.pattern === 'he'), true);
    assert.strictEqual(results.some(r => r.pattern === 'hers'), true);
  });

  it('should find overlapping patterns', () => {
    const ac = new AhoCorasick(['abc', 'bc', 'c']);
    const results = ac.search('abc');

    assert.strictEqual(results.length, 3);
  });

  it('should handle no matches', () => {
    const ac = new AhoCorasick(['hello', 'world']);
    const results = ac.search('foo bar');

    assert.strictEqual(results.length, 0);
  });

  it('should handle empty text', () => {
    const ac = new AhoCorasick(['hello']);
    const results = ac.search('');

    assert.strictEqual(results.length, 0);
  });
});
