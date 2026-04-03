import { Trie } from './trie.js';

async function test(name: string, fn: () => void | Promise<void>) {
  try {
    await fn();
    console.log(`✓ ${name}`);
  } catch (e: any) {
    console.error(`✗ ${name}`);
    console.error(`  ${e.message}`);
    process.exit(1);
  }
}

function assert(condition: boolean, message: string) {
  if (!condition) throw new Error(message);
}

async function runTests() {
  await test('should insert and search words', () => {
    const trie = new Trie();
    trie.insert('hello');
    trie.insert('world');
    assert(trie.search('hello') === true, 'Should find hello');
    assert(trie.search('world') === true, 'Should find world');
    assert(trie.search('hell') === false, 'Should not find hell');
  });

  await test('should check prefix', () => {
    const trie = new Trie();
    trie.insert('hello');
    trie.insert('help');
    assert(trie.startsWith('hel') === true, 'Should find prefix hel');
    assert(trie.startsWith('wor') === false, 'Should not find prefix wor');
  });

  await test('should delete words', () => {
    const trie = new Trie();
    trie.insert('hello');
    trie.insert('help');
    trie.delete('hello');
    assert(trie.search('hello') === false, 'Should not find deleted word');
    assert(trie.search('help') === true, 'Should still find help');
  });

  await test('should find words with prefix', () => {
    const trie = new Trie();
    trie.insert('hello');
    trie.insert('help');
    trie.insert('world');
    const words = trie.findWordsWithPrefix('hel');
    assert(words.length === 2, 'Should find 2 words');
    assert(words.includes('hello') && words.includes('help'), 'Should include hello and help');
  });

  await test('should get all words', () => {
    const trie = new Trie();
    trie.insert('cat');
    trie.insert('dog');
    trie.insert('bird');
    const words = trie.getAllWords();
    assert(words.length === 3, 'Should have 3 words');
    assert(words.includes('cat') && words.includes('dog') && words.includes('bird'), 'Should include all words');
  });

  console.log('✅ All tests passed');
}

runTests();
