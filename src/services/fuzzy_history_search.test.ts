/**
 * FuzzyHistorySearch TDD 测试
 * 模糊历史搜索：add/search/getTopCommands/getStats/clear
 */
import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { FuzzyHistorySearch } from './fuzzy_history_search.js';

describe('FuzzyHistorySearch', () => {
  it('add and search exact match scores 100', () => {
    const fhs = new FuzzyHistorySearch();
    fhs.add('npm run build');
    const results = fhs.search('npm run build');
    assert.equal(results.length, 1);
    assert.equal(results[0].score, 100);
  });

  it('prefix match scores >= 80', () => {
    const fhs = new FuzzyHistorySearch();
    fhs.add('npm run build');
    const results = fhs.search('npm run');
    assert.ok(results.length > 0);
    assert.ok(results[0].score >= 80);
  });

  it('fuzzy match returns results for subsequence', () => {
    const fhs = new FuzzyHistorySearch();
    fhs.add('npm run build');
    const results = fhs.search('nrb');
    assert.ok(results.length > 0);
    assert.ok(results[0].score > 0);
    assert.ok(results[0].score < 80);
  });

  it('non-matching query returns empty', () => {
    const fhs = new FuzzyHistorySearch();
    fhs.add('npm run build');
    const results = fhs.search('zzz');
    assert.equal(results.length, 0);
  });

  it('empty query returns all entries sorted by recency', () => {
    const fhs = new FuzzyHistorySearch();
    fhs.add('cmd-a');
    fhs.add('cmd-b');
    const results = fhs.search('');
    assert.equal(results.length, 2);
  });

  it('repeated add increases count', () => {
    const fhs = new FuzzyHistorySearch();
    fhs.add('git status');
    fhs.add('git status');
    fhs.add('git status');
    const results = fhs.search('git status');
    assert.equal(results[0].count, 3);
  });

  it('getTopCommands returns by frequency descending', () => {
    const fhs = new FuzzyHistorySearch();
    fhs.add('rareCmd');
    fhs.add('commonCmd');
    fhs.add('commonCmd');
    fhs.add('commonCmd');
    const top = fhs.getTopCommands(2);
    assert.equal(top[0].command, 'commonCmd');
    assert.equal(top[0].count, 3);
  });

  it('getStats returns correct counts', () => {
    const fhs = new FuzzyHistorySearch();
    fhs.add('cmd1');
    fhs.add('cmd2');
    fhs.add('cmd1');
    const stats = fhs.getStats();
    assert.equal(stats.totalEntries, 2);
    assert.equal(stats.totalExecutions, 3);
  });

  it('clear empties all history', () => {
    const fhs = new FuzzyHistorySearch();
    fhs.add('something');
    fhs.clear();
    assert.equal(fhs.getStats().totalEntries, 0);
    assert.equal(fhs.search('something').length, 0);
  });

  it('limit parameter restricts result count', () => {
    const fhs = new FuzzyHistorySearch();
    for (let i = 0; i < 10; i++) fhs.add(`command-${i}`);
    const results = fhs.search('command', 3);
    assert.ok(results.length <= 3);
  });

  it('results sorted by score then count', () => {
    const fhs = new FuzzyHistorySearch();
    fhs.add('git push');  // prefix match for "git"
    fhs.add('git status'); // prefix match for "git"
    fhs.add('git status'); // count=2
    const results = fhs.search('git pu');
    // 'git push' should be exact prefix match at higher score
    assert.ok(results.length > 0);
    assert.equal(results[0].command, 'git push');
  });
});
