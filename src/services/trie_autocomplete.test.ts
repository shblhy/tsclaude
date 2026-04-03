/**
 * TrieAutocomplete 单元测试
 */

import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { TrieAutocomplete } from './trie_autocomplete.js';

describe('TrieAutocomplete', () => {
  it('insert 和 search 精确匹配', () => {
    const trie = new TrieAutocomplete();
    trie.insert('hello');
    assert.equal(trie.search('hello'), true);
    assert.equal(trie.search('hell'), false);
  });

  it('startsWith 前缀匹配', () => {
    const trie = new TrieAutocomplete();
    trie.insert('hello');
    assert.equal(trie.startsWith('hel'), true);
    assert.equal(trie.startsWith('world'), false);
  });

  it('getSuggestions 返回所有匹配前缀的单词', () => {
    const trie = new TrieAutocomplete();
    trie.insert('apple');
    trie.insert('app');
    trie.insert('application');
    trie.insert('apply');
    trie.insert('banana');
    const suggestions = trie.getSuggestions('app');
    assert.ok(suggestions.includes('app'));
    assert.ok(suggestions.includes('apple'));
    assert.ok(suggestions.includes('application'));
    assert.ok(suggestions.includes('apply'));
    assert.equal(suggestions.includes('banana'), false);
  });

  it('getSuggestions 限制返回数量', () => {
    const trie = new TrieAutocomplete();
    trie.insert('ab');
    trie.insert('abc');
    trie.insert('abcd');
    trie.insert('abcde');
    const suggestions = trie.getSuggestions('a', 2);
    assert.equal(suggestions.length, 2);
  });

  it('delete 删除单词后不再匹配', () => {
    const trie = new TrieAutocomplete();
    trie.insert('hello');
    trie.insert('help');
    trie.delete('hello');
    assert.equal(trie.search('hello'), false);
    assert.equal(trie.search('help'), true);
  });

  it('空前缀返回所有词', () => {
    const trie = new TrieAutocomplete();
    trie.insert('cat');
    trie.insert('dog');
    const suggestions = trie.getSuggestions('');
    assert.ok(suggestions.includes('cat'));
    assert.ok(suggestions.includes('dog'));
  });

  it('不存在的前缀返回空数组', () => {
    const trie = new TrieAutocomplete();
    trie.insert('apple');
    assert.deepEqual(trie.getSuggestions('xyz'), []);
  });

  it('size 返回词汇数量', () => {
    const trie = new TrieAutocomplete();
    trie.insert('a');
    trie.insert('b');
    trie.insert('c');
    assert.equal(trie.size, 3);
  });
});
