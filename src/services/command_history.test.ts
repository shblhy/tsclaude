import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { CommandHistory } from './command_history.ts';

describe('CommandHistory', () => {
  it('should add and retrieve commands', () => {
    const history = new CommandHistory();
    history.push('ls -la');
    history.push('git status');
    assert.equal(history.size(), 2);
  });

  it('should navigate backwards with prev', () => {
    const history = new CommandHistory();
    history.push('cmd1');
    history.push('cmd2');
    assert.equal(history.prev(), 'cmd2');
    assert.equal(history.prev(), 'cmd1');
  });

  it('should navigate forwards with next', () => {
    const history = new CommandHistory();
    history.push('cmd1');
    history.push('cmd2');
    history.prev();
    history.prev();
    assert.equal(history.next(), 'cmd2');
    assert.equal(history.next(), undefined);
  });

  it('should reset navigation position on new push', () => {
    const history = new CommandHistory();
    history.push('old');
    history.prev();
    history.push('new');
    assert.equal(history.prev(), 'new');
  });

  it('should respect maxSize limit', () => {
    const history = new CommandHistory(3);
    history.push('a');
    history.push('b');
    history.push('c');
    history.push('d');
    assert.equal(history.size(), 3);
    assert.equal(history.prev(), 'd');
  });

  it('should not store consecutive duplicates', () => {
    const history = new CommandHistory();
    history.push('dup');
    history.push('dup');
    assert.equal(history.size(), 1);
  });

  it('toArray returns all entries in push order', () => {
    const history = new CommandHistory();
    history.push('a');
    history.push('b');
    assert.deepEqual(history.toArray(), ['a', 'b']);
  });
});
