import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { AbortSignalCoordinator } from './abort_signal_coordinator';

describe('AbortSignalCoordinator', () => {
  it('should create child signal that aborts when parent aborts', () => {
    const coord = new AbortSignalCoordinator();
    const parent = new AbortController();
    const child = coord.derive(parent.signal, 'child1');
    assert.equal(child.aborted, false);
    parent.abort('parent aborted');
    assert.equal(child.aborted, true);
  });

  it('should abort child without affecting parent', () => {
    const coord = new AbortSignalCoordinator();
    const parent = new AbortController();
    const child = coord.derive(parent.signal, 'child1');
    coord.abort('child1', 'child aborted');
    assert.equal(child.aborted, true);
    assert.equal(parent.signal.aborted, false);
  });

  it('should track all active signals', () => {
    const coord = new AbortSignalCoordinator();
    const parent = new AbortController();
    coord.derive(parent.signal, 'a');
    coord.derive(parent.signal, 'b');
    assert.equal(coord.activeCount(), 2);
  });

  it('should remove signal from tracking when aborted', () => {
    const coord = new AbortSignalCoordinator();
    const parent = new AbortController();
    coord.derive(parent.signal, 'x');
    coord.abort('x', 'done');
    assert.equal(coord.activeCount(), 0);
  });

  it('should abort all children', () => {
    const coord = new AbortSignalCoordinator();
    const parent = new AbortController();
    const c1 = coord.derive(parent.signal, 'c1');
    const c2 = coord.derive(parent.signal, 'c2');
    coord.abortAll('shutdown');
    assert.equal(c1.aborted, true);
    assert.equal(c2.aborted, true);
    assert.equal(coord.activeCount(), 0);
  });

  it('should create standalone signal (no parent)', () => {
    const coord = new AbortSignalCoordinator();
    const sig = coord.create('standalone');
    assert.equal(sig.aborted, false);
    coord.abort('standalone', 'done');
    assert.equal(sig.aborted, true);
  });

  it('should report reason when aborted', () => {
    const coord = new AbortSignalCoordinator();
    const sig = coord.create('task1');
    coord.abort('task1', 'timeout');
    assert.equal(sig.reason, 'timeout');
  });
});
