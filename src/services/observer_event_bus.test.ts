import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { ObserverEventBus } from './observer_event_bus.ts';

describe('ObserverEventBus', () => {
  it('subscribes and receives events', () => {
    const bus = new ObserverEventBus<{ type: string; value: number }>();
    const received: number[] = [];
    bus.subscribe(e => received.push(e.value));
    bus.publish({ type: 'test', value: 42 });
    assert.deepEqual(received, [42]);
  });

  it('multiple subscribers all receive events', () => {
    const bus = new ObserverEventBus<number>();
    const a: number[] = [];
    const b: number[] = [];
    bus.subscribe(v => a.push(v));
    bus.subscribe(v => b.push(v));
    bus.publish(1);
    bus.publish(2);
    assert.deepEqual(a, [1, 2]);
    assert.deepEqual(b, [1, 2]);
  });

  it('unsubscribe stops receiving events', () => {
    const bus = new ObserverEventBus<number>();
    const received: number[] = [];
    const unsub = bus.subscribe(v => received.push(v));
    bus.publish(1);
    unsub();
    bus.publish(2);
    assert.deepEqual(received, [1]);
  });

  it('subscribeOnce fires only once', () => {
    const bus = new ObserverEventBus<string>();
    const received: string[] = [];
    bus.subscribeOnce(v => received.push(v));
    bus.publish('a');
    bus.publish('b');
    assert.deepEqual(received, ['a']);
  });

  it('getSubscriberCount returns active subscribers', () => {
    const bus = new ObserverEventBus<number>();
    assert.equal(bus.getSubscriberCount(), 0);
    const unsub = bus.subscribe(() => {});
    assert.equal(bus.getSubscriberCount(), 1);
    unsub();
    assert.equal(bus.getSubscriberCount(), 0);
  });

  it('clear removes all subscribers', () => {
    const bus = new ObserverEventBus<number>();
    bus.subscribe(() => {});
    bus.subscribe(() => {});
    bus.clear();
    assert.equal(bus.getSubscriberCount(), 0);
  });

  it('publish with no subscribers does not throw', () => {
    const bus = new ObserverEventBus<number>();
    assert.doesNotThrow(() => bus.publish(42));
  });
});
