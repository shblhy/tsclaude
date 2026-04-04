import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { TypedEventEmitter } from './typed_event_emitter.ts';

describe('TypedEventEmitter', () => {
  it('emits events to registered listeners', () => {
    const emitter = new TypedEventEmitter<{ data: string }>();
    const received: string[] = [];
    emitter.on('data', (val) => received.push(val));
    emitter.emit('data', 'hello');
    emitter.emit('data', 'world');
    assert.deepEqual(received, ['hello', 'world']);
  });

  it('off removes a specific listener', () => {
    const emitter = new TypedEventEmitter<{ count: number }>();
    const calls: number[] = [];
    const handler = (n: number) => calls.push(n);
    emitter.on('count', handler);
    emitter.emit('count', 1);
    emitter.off('count', handler);
    emitter.emit('count', 2);
    assert.deepEqual(calls, [1]);
  });

  it('once fires listener only once', () => {
    const emitter = new TypedEventEmitter<{ ping: void }>();
    let count = 0;
    emitter.once('ping', () => count++);
    emitter.emit('ping', undefined);
    emitter.emit('ping', undefined);
    assert.equal(count, 1);
  });

  it('multiple listeners for same event all receive it', () => {
    const emitter = new TypedEventEmitter<{ msg: string }>();
    const log: string[] = [];
    emitter.on('msg', (m) => log.push('a:' + m));
    emitter.on('msg', (m) => log.push('b:' + m));
    emitter.emit('msg', 'hi');
    assert.deepEqual(log, ['a:hi', 'b:hi']);
  });

  it('emitting unknown event does not throw', () => {
    const emitter = new TypedEventEmitter<{ x: number }>();
    assert.doesNotThrow(() => emitter.emit('x', 99));
  });
});
