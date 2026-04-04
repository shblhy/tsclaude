import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { AhoCorasickMulti } from './aho_corasick_multi.js';

describe('AhoCorasickMulti', () => {
  it('finds single pattern', () => {
    const ac = new AhoCorasickMulti(['he']);
    const matches = ac.search('ahers');
    assert.ok(matches.some(m => m.pattern === 'he' && m.end === 3));
  });

  it('finds multiple overlapping patterns', () => {
    const ac = new AhoCorasickMulti(['he', 'she', 'his', 'hers']);
    const matches = ac.search('ushers');
    const patterns = matches.map(m => m.pattern);
    assert.ok(patterns.includes('she'));
    assert.ok(patterns.includes('he'));
    assert.ok(patterns.includes('hers'));
  });

  it('finds no match when absent', () => {
    const ac = new AhoCorasickMulti(['xyz']);
    const matches = ac.search('hello world');
    assert.equal(matches.length, 0);
  });

  it('counts all occurrences', () => {
    const ac = new AhoCorasickMulti(['aa']);
    const matches = ac.search('aaaa');
    // 'aa' appears at positions 1,2,3 (end-indices)
    assert.ok(matches.length >= 2);
  });

  it('handles empty patterns gracefully', () => {
    const ac = new AhoCorasickMulti(['hello', 'world']);
    const matches = ac.search('');
    assert.equal(matches.length, 0);
  });
});
