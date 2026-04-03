import { describe, it } from 'node:test';
import assert from 'node:assert';
import { CommandHistory } from './command_history';

describe('CommandHistory', () => {
  it('should execute and record command', () => {
    let value = 0;
    const history = new CommandHistory();

    history.execute(() => { value = 10; }, () => { value = 0; });
    assert.strictEqual(value, 10);
    assert.strictEqual(history.canUndo(), true);
  });

  it('should undo command', () => {
    let value = 0;
    const history = new CommandHistory();

    history.execute(() => { value = 10; }, () => { value = 0; });
    history.undo();

    assert.strictEqual(value, 0);
    assert.strictEqual(history.canUndo(), false);
  });

  it('should redo command', () => {
    let value = 0;
    const history = new CommandHistory();

    history.execute(() => { value = 10; }, () => { value = 0; });
    history.undo();
    history.redo();

    assert.strictEqual(value, 10);
    assert.strictEqual(history.canRedo(), false);
  });

  it('should handle multiple commands', () => {
    let value = 0;
    const history = new CommandHistory();

    history.execute(() => { value += 5; }, () => { value -= 5; });
    history.execute(() => { value += 3; }, () => { value -= 3; });

    assert.strictEqual(value, 8);

    history.undo();
    assert.strictEqual(value, 5);

    history.undo();
    assert.strictEqual(value, 0);
  });

  it('should clear redo stack on new command', () => {
    let value = 0;
    const history = new CommandHistory();

    history.execute(() => { value = 10; }, () => { value = 0; });
    history.undo();
    history.execute(() => { value = 20; }, () => { value = 0; });

    assert.strictEqual(history.canRedo(), false);
    assert.strictEqual(value, 20);
  });

  it('should respect max size', () => {
    let value = 0;
    const history = new CommandHistory(2);

    history.execute(() => { value = 1; }, () => { value = 0; });
    history.execute(() => { value = 2; }, () => { value = 1; });
    history.execute(() => { value = 3; }, () => { value = 2; });

    history.undo();
    history.undo();

    assert.strictEqual(value, 1);
    assert.strictEqual(history.canUndo(), false);
  });

  it('should clear all history', () => {
    let value = 0;
    const history = new CommandHistory();

    history.execute(() => { value = 10; }, () => { value = 0; });
    history.clear();

    assert.strictEqual(history.canUndo(), false);
    assert.strictEqual(history.canRedo(), false);
  });
});
