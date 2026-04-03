/**
 * Tests for CommandHistoryStore
 */
import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { CommandHistoryStore } from './command_history_store.js';

describe('CommandHistoryStore', () => {
  describe('push', () => {
    it('adds command to history', () => {
      const s = new CommandHistoryStore();
      s.push('git status');
      assert.equal(s.size(), 1);
    });
    it('maintains insertion order', () => {
      const s = new CommandHistoryStore();
      s.push('cmd1');
      s.push('cmd2');
      assert.deepEqual(s.getAll(), ['cmd1', 'cmd2']);
    });
    it('allows duplicate commands', () => {
      const s = new CommandHistoryStore();
      s.push('ls');
      s.push('ls');
      assert.equal(s.size(), 2);
    });
  });

  describe('getLast', () => {
    it('returns undefined when empty', () => {
      const s = new CommandHistoryStore();
      assert.equal(s.getLast(), undefined);
    });
    it('returns most recent command', () => {
      const s = new CommandHistoryStore();
      s.push('cmd1');
      s.push('cmd2');
      assert.equal(s.getLast(), 'cmd2');
    });
  });

  describe('getAll', () => {
    it('returns empty array initially', () => {
      const s = new CommandHistoryStore();
      assert.deepEqual(s.getAll(), []);
    });
    it('returns copy not reference', () => {
      const s = new CommandHistoryStore();
      s.push('ls');
      const all = s.getAll();
      all.push('hacked');
      assert.equal(s.size(), 1);
    });
  });

  describe('search', () => {
    it('finds matching commands', () => {
      const s = new CommandHistoryStore();
      s.push('git status');
      s.push('git push');
      s.push('npm test');
      const results = s.search('git');
      assert.deepEqual(results, ['git status', 'git push']);
    });
    it('returns empty when no match', () => {
      const s = new CommandHistoryStore();
      s.push('ls');
      assert.deepEqual(s.search('xyz'), []);
    });
    it('is case-insensitive', () => {
      const s = new CommandHistoryStore();
      s.push('Git Status');
      assert.equal(s.search('git').length, 1);
    });
  });

  describe('clear', () => {
    it('removes all commands', () => {
      const s = new CommandHistoryStore();
      s.push('cmd1');
      s.push('cmd2');
      s.clear();
      assert.equal(s.size(), 0);
    });
    it('allows adding after clear', () => {
      const s = new CommandHistoryStore();
      s.push('old');
      s.clear();
      s.push('new');
      assert.deepEqual(s.getAll(), ['new']);
    });
  });

  describe('maxSize', () => {
    it('evicts oldest when max exceeded', () => {
      const s = new CommandHistoryStore(3);
      s.push('a');
      s.push('b');
      s.push('c');
      s.push('d');
      assert.deepEqual(s.getAll(), ['b', 'c', 'd']);
    });
    it('does not evict within max size', () => {
      const s = new CommandHistoryStore(5);
      s.push('a');
      s.push('b');
      assert.equal(s.size(), 2);
    });
  });
});
