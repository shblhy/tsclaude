import { describe, it } from 'node:test';
import assert from 'node:assert';
import { Snapshot } from '../../src/infra/snapshot.js';

describe('Snapshot', () => {
  it('should create and restore snapshots', () => {
    const snapshot = new Snapshot();
    const state = { count: 10, name: 'test' };

    const id = snapshot.save(state);
    const restored = snapshot.restore(id);

    assert.deepStrictEqual(restored, state);
  });

  it('should handle multiple snapshots', () => {
    const snapshot = new Snapshot();

    const id1 = snapshot.save({ value: 1 });
    const id2 = snapshot.save({ value: 2 });

    assert.deepStrictEqual(snapshot.restore(id1), { value: 1 });
    assert.deepStrictEqual(snapshot.restore(id2), { value: 2 });
  });

  it('should list all snapshots', () => {
    const snapshot = new Snapshot();

    snapshot.save({ value: 1 });
    snapshot.save({ value: 2 });

    const list = snapshot.list();
    assert.strictEqual(list.length, 2);
  });

  it('should delete snapshots', () => {
    const snapshot = new Snapshot();
    const id = snapshot.save({ value: 1 });

    snapshot.delete(id);
    assert.strictEqual(snapshot.restore(id), null);
  });

  it('should limit snapshot count', () => {
    const snapshot = new Snapshot(2);

    snapshot.save({ value: 1 });
    snapshot.save({ value: 2 });
    snapshot.save({ value: 3 });

    const list = snapshot.list();
    assert.strictEqual(list.length, 2);
  });
});
