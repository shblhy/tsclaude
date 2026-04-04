import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { EventBus } from './event_bus.ts';

describe('EventBus', () => {
  it('should deliver events to subscribers', () => {
    const bus = new EventBus();
    const received: number[] = [];
    bus.on('count', (n: number) => received.push(n));
    bus.emit('count', 1);
    bus.emit('count', 2);
    assert.deepEqual(received, [1, 2]);
  });

  it('should support multiple subscribers for same event', () => {
    const bus = new EventBus();
    let a = 0, b = 0;
    bus.on('tick', () => a++);
    bus.on('tick', () => b++);
    bus.emit('tick');
    assert.equal(a, 1);
    assert.equal(b, 1);
  });

  it('should allow unsubscribing', () => {
    const bus = new EventBus();
    const calls: string[] = [];
    const unsub = bus.on('msg', (s: string) => calls.push(s));
    bus.emit('msg', 'hello');
    unsub();
    bus.emit('msg', 'world');
    assert.deepEqual(calls, ['hello']);
  });

  it('should support once listeners', () => {
    const bus = new EventBus();
    let count = 0;
    bus.once('ping', () => count++);
    bus.emit('ping');
    bus.emit('ping');
    assert.equal(count, 1);
  });

  it('should not fail on emit with no subscribers', () => {
    const bus = new EventBus();
    assert.doesNotThrow(() => bus.emit('unknown'));
  });

  it('should report listener count', () => {
    const bus = new EventBus();
    bus.on('x', () => {});
    bus.on('x', () => {});
    assert.equal(bus.listenerCount('x'), 2);
  });

  it('should remove all listeners for event', () => {
    const bus = new EventBus();
    bus.on('y', () => {});
    bus.on('y', () => {});
    bus.off('y');
    assert.equal(bus.listenerCount('y'), 0);
  });
});
