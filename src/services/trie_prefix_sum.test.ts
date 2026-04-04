import { strict as assert } from 'assert';
import { test } from 'node:test';
import { TriePrefixSum } from './trie_prefix_sum.ts';

test('count with prefix', () => {
  const trie = new TriePrefixSum();
  trie.insert('apple');
  trie.insert('app');
  trie.insert('application');
  assert.equal(trie.countWithPrefix('app'), 3);
  assert.equal(trie.countWithPrefix('appl'), 2);
});

test('count exact word', () => {
  const trie = new TriePrefixSum();
  trie.insert('hello');
  trie.insert('hello');
  trie.insert('world');
  assert.equal(trie.countWord('hello'), 2);
  assert.equal(trie.countWord('world'), 1);
  assert.equal(trie.countWord('hi'), 0);
});

test('missing prefix returns 0', () => {
  const trie = new TriePrefixSum();
  trie.insert('abc');
  assert.equal(trie.countWithPrefix('xyz'), 0);
});
