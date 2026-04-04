import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { CommandPatternDispatcher } from './command_pattern_dispatcher.ts';

describe('CommandPatternDispatcher', () => {
  it('executes a registered command', async () => {
    const dispatcher = new CommandPatternDispatcher();
    dispatcher.register('greet', async (payload: { name: string }) => `Hello, ${payload.name}!`);
    const result = await dispatcher.dispatch('greet', { name: 'World' });
    assert.equal(result, 'Hello, World!');
  });

  it('throws when command not found', async () => {
    const dispatcher = new CommandPatternDispatcher();
    await assert.rejects(() => dispatcher.dispatch('unknown', {}), /not found/i);
  });

  it('supports undo via command history', async () => {
    const dispatcher = new CommandPatternDispatcher();
    const log: string[] = [];
    dispatcher.register('add', async (p: { v: string }) => { log.push(p.v); return p.v; },
      async (p: { v: string }) => { log.splice(log.indexOf(p.v), 1); });
    await dispatcher.dispatch('add', { v: 'item1' });
    await dispatcher.dispatch('add', { v: 'item2' });
    assert.deepEqual(log, ['item1', 'item2']);
    await dispatcher.undo();
    assert.deepEqual(log, ['item1']);
  });

  it('undo does nothing when history is empty', async () => {
    const dispatcher = new CommandPatternDispatcher();
    await dispatcher.undo(); // should not throw
  });

  it('getHistory returns executed commands', async () => {
    const dispatcher = new CommandPatternDispatcher();
    dispatcher.register('noop', async () => null);
    await dispatcher.dispatch('noop', {});
    await dispatcher.dispatch('noop', {});
    assert.equal(dispatcher.getHistory().length, 2);
  });

  it('clearHistory empties the history', async () => {
    const dispatcher = new CommandPatternDispatcher();
    dispatcher.register('noop', async () => null);
    await dispatcher.dispatch('noop', {});
    dispatcher.clearHistory();
    assert.equal(dispatcher.getHistory().length, 0);
  });

  it('overrides existing command on re-register', async () => {
    const dispatcher = new CommandPatternDispatcher();
    dispatcher.register('cmd', async () => 'v1');
    dispatcher.register('cmd', async () => 'v2');
    const result = await dispatcher.dispatch('cmd', {});
    assert.equal(result, 'v2');
  });
});
