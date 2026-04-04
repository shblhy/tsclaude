import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { EventEmitter } from './event_emitter.ts';

describe('EventEmitter', () => {
  it('calls registered listener on emit', () => {
    const emitter = new EventEmitter<{ greet: string }>();
    const received: string[] = [];
    emitter.on('greet', (msg) => received.push(msg));
    emitter.emit('greet', 'hello');
    assert.deepEqual(received, ['hello']);
  });

  it('supports multiple listeners for same event', () => {
    const emitter = new EventEmitter<{ click: number }>();
    const results: number[] = [];
    emitter.on('click', (n) => results.push(n));
    emitter.on('click', (n) => results.push(n * 2));
    emitter.emit('click', 3);
    assert.deepEqual(results, [3, 6]);
  });

  it('once listener fires only once', () => {
    const emitter = new EventEmitter<{ ping: void }>();
    let count = 0;
    emitter.once('ping', () => count++);
    emitter.emit('ping', undefined);
    emitter.emit('ping', undefined);
    assert.equal(count, 1);
  });

  it('off removes a listener', () => {
    const emitter = new EventEmitter<{ data: string }>();
    const fn = (s: string) => { throw new Error(`should not be called: ${s}`); };
    emitter.on('data', fn);
    emitter.off('data', fn);
    emitter.emit('data', 'test');
  });

  it('listenerCount returns correct count', () => {
    const emitter = new EventEmitter<{ x: number }>();
    assert.equal(emitter.listenerCount('x'), 0);
    emitter.on('x', () => {});
    emitter.on('x', () => {});
    assert.equal(emitter.listenerCount('x'), 2);
  });

  it('removeAllListeners clears all for event', () => {
    const emitter = new EventEmitter<{ y: string }>();
    emitter.on('y', () => {});
    emitter.on('y', () => {});
    emitter.removeAllListeners('y');
    assert.equal(emitter.listenerCount('y'), 0);
  });
});
