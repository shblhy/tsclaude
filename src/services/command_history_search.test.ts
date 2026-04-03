/**
 * CommandHistorySearch TDD 测试
 * 命令历史搜索：search/prefixSearch/getRecent/addEntry
 */
import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { CommandHistorySearch } from './command_history_search.js';

describe('CommandHistorySearch', () => {
  it('search finds substring matches case-insensitively', () => {
    const chs = new CommandHistorySearch(['git status', 'npm install', 'git push']);
    const results = chs.search('GIT');
    assert.equal(results.length, 2);
  });

  it('search returns most recent first (reverse order)', () => {
    const chs = new CommandHistorySearch(['git status', 'npm install', 'git push']);
    const results = chs.search('git');
    assert.equal(results[0], 'git push'); // last in array = most recent
  });

  it('search deduplicates results', () => {
    const chs = new CommandHistorySearch(['git status', 'git status', 'git push']);
    const results = chs.search('git');
    assert.ok(results.filter(r => r === 'git status').length === 1);
  });

  it('search with empty query returns empty array', () => {
    const chs = new CommandHistorySearch(['git status']);
    assert.deepEqual(chs.search(''), []);
  });

  it('search with limit restricts results', () => {
    const chs = new CommandHistorySearch(['git a', 'git b', 'git c', 'git d']);
    const results = chs.search('git', 2);
    assert.equal(results.length, 2);
  });

  it('prefixSearch matches prefix case-insensitively', () => {
    const chs = new CommandHistorySearch(['npm install', 'npm run build', 'git push']);
    const results = chs.prefixSearch('NPM');
    assert.equal(results.length, 2);
  });

  it('prefixSearch does not match non-prefix substring', () => {
    const chs = new CommandHistorySearch(['git status']);
    const results = chs.prefixSearch('status');
    assert.equal(results.length, 0);
  });

  it('prefixSearch deduplicates', () => {
    const chs = new CommandHistorySearch(['npm install', 'npm install', 'npm run']);
    const results = chs.prefixSearch('npm');
    assert.equal(results.filter(r => r === 'npm install').length, 1);
  });

  it('getRecent returns last N entries in reverse order', () => {
    const chs = new CommandHistorySearch(['a', 'b', 'c', 'd', 'e']);
    const recent = chs.getRecent(3);
    assert.deepEqual(recent, ['e', 'd', 'c']);
  });

  it('getRecent with n > history length returns all', () => {
    const chs = new CommandHistorySearch(['a', 'b']);
    assert.equal(chs.getRecent(100).length, 2);
  });

  it('addEntry appends to history', () => {
    const chs = new CommandHistorySearch(['existing']);
    chs.addEntry('new-cmd');
    const results = chs.search('new-cmd');
    assert.equal(results.length, 1);
    assert.equal(results[0], 'new-cmd');
  });

  it('addEntry makes new entry appear as most recent', () => {
    const chs = new CommandHistorySearch(['old']);
    chs.addEntry('new');
    const recent = chs.getRecent(1);
    assert.deepEqual(recent, ['new']);
  });
});
