import { describe, it } from 'node:test';
import assert from 'node:assert';
import { Command } from './command';

describe('Command', () => {
  it('should execute action', () => {
    let value = 0;
    const command = new Command(() => { value = 10; });

    command.execute();
    assert.strictEqual(value, 10);
  });

  it('should undo action', () => {
    let value = 0;
    const command = new Command(
      () => { value = 10; },
      () => { value = 0; }
    );

    command.execute();
    assert.strictEqual(value, 10);

    command.undo();
    assert.strictEqual(value, 0);
  });

  it('should handle command without undo', () => {
    let value = 0;
    const command = new Command(() => { value = 10; });

    command.execute();
    assert.strictEqual(value, 10);

    command.undo();
    assert.strictEqual(value, 10);
  });

  it('should support multiple executions', () => {
    let value = 0;
    const command = new Command(
      () => { value += 5; },
      () => { value -= 5; }
    );

    command.execute();
    assert.strictEqual(value, 5);

    command.execute();
    assert.strictEqual(value, 10);

    command.undo();
    assert.strictEqual(value, 5);
  });

  it('should work with complex state changes', () => {
    const state = { count: 0, name: 'initial' };
    const command = new Command(
      () => {
        state.count = 100;
        state.name = 'updated';
      },
      () => {
        state.count = 0;
        state.name = 'initial';
      }
    );

    command.execute();
    assert.strictEqual(state.count, 100);
    assert.strictEqual(state.name, 'updated');

    command.undo();
    assert.strictEqual(state.count, 0);
    assert.strictEqual(state.name, 'initial');
  });
});
