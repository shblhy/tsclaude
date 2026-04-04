import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { BKTree } from './bk_tree.js';

function editDistance(a: string, b: string): number {
  const m = a.length, n = b.length;
  const dp = Array.from({ length: m + 1 }, (_, i) => Array.from({ length: n + 1 }, (_, j) => i === 0 ? j : j === 0 ? i : 0));
  for (let i = 1; i <= m; i++)
    for (let j = 1; j <= n; j++)
      dp[i][j] = a[i-1] === b[j-1] ? dp[i-1][j-1] : 1 + Math.min(dp[i-1][j], dp[i][j-1], dp[i-1][j-1]);
  return dp[m][n];
}

describe('BKTree', () => {
  it('finds exact matches (tolerance 0)', () => {
    const tree = new BKTree<string>(editDistance);
    tree.add('hello');
    tree.add('world');
    tree.add('help');
    const results = tree.search('hello', 0);
    assert.deepEqual(results, ['hello']);
  });

  it('finds words within edit distance', () => {
    const tree = new BKTree<string>(editDistance);
    ['book', 'books', 'cake', 'bake', 'cape', 'cart'].forEach(w => tree.add(w));
    const results = tree.search('bake', 1);
    assert.ok(results.includes('bake'));
    assert.ok(results.includes('cake'));
    assert.ok(!results.includes('cart')); // cart is distance 3
  });

  it('returns empty for no matches', () => {
    const tree = new BKTree<string>(editDistance);
    tree.add('hello');
    const results = tree.search('xyz', 0);
    assert.deepEqual(results, []);
  });

  it('handles single node tree', () => {
    const tree = new BKTree<string>(editDistance);
    tree.add('test');
    assert.deepEqual(tree.search('test', 0), ['test']);
    assert.deepEqual(tree.search('best', 1), ['test']);
  });
});
