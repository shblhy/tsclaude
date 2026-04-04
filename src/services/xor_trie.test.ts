import { strict as assert } from 'assert';
import { test } from 'node:test';
import { XorTrie } from './xor_trie.ts';

test('max XOR with single element', () => {
  const trie = new XorTrie();
  trie.insert(5); // 101
  // 5 XOR 2 = 7, but let's check that maxXor gives correct answer
  assert.equal(trie.maxXor(2), 7); // 101 XOR 010 = 111 = 7
});

test('max XOR among multiple elements', () => {
  const trie = new XorTrie();
  for (const n of [3, 10, 5, 25, 2, 8]) trie.insert(n);
  // For query 5 (00101), best XOR is with 25 (11001) = 28
  assert.equal(trie.maxXor(5), 28);
});

test('insert multiple and query', () => {
  const trie = new XorTrie();
  trie.insert(0);
  trie.insert(15);
  assert.ok(trie.maxXor(0) > 0);
});
