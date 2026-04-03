/**
 * Tests for EventBus
 */
import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { EventBus } from './event_bus.js';

describe('EventBus', () => {
  describe('on/emit', () => {
    it('calls handler when event emitted', () => {
      const bus = new EventBus();
      let called = false;
      bus.on('test', () => { called = true; });
      bus.emit('test', {});
      assert.equal(called, true);
    });

    it('passes payload to handler', () => {
      const bus = new EventBus();
      let received: unknown;
      bus.on('data', (payload) => { received = payload; });
      bus.emit('data', { value: 42 });
      assert.deepEqual(received, { value: 42 });
    });

    it('does not call handler for different event', () => {
      const bus = new EventBus();
      let called = false;
      bus.on('event-a', () => { called = true; });
      bus.emit('event-b', {});
      assert.equal(called, false);
    });

    it('calls all handlers for same event', () => {
      const bus = new EventBus();
      let count = 0;
      bus.on('tick', () => count++);
      bus.on('tick', () => count++);
      bus.emit('tick', {});
      assert.equal(count, 2);
    });

    it('emitting event with no listeners does not throw', () => {
      const bus = new EventBus();
      assert.doesNotThrow(() => bus.emit('unknown', {}));
    });
  });

  describe('off', () => {
    it('removes specific handler', () => {
      const bus = new EventBus();
      let count = 0;
      const handler = () => count++;
      bus.on('tick', handler);
      bus.off('tick', handler);
      bus.emit('tick', {});
      assert.equal(count, 0);
    });

    it('does not affect other handlers', () => {
      const bus = new EventBus();
      let count = 0;
      const h1 = () => count++;
      const h2 = () => count++;
      bus.on('tick', h1);
      bus.on('tick', h2);
      bus.off('tick', h1);
      bus.emit('tick', {});
      assert.equal(count, 1);
    });

    it('off for unknown event does not throw', () => {
      const bus = new EventBus();
      assert.doesNotThrow(() => bus.off('unknown', () => {}));
    });
  });

  describe('once', () => {
    it('calls handler only once', () => {
      const bus = new EventBus();
      let count = 0;
      bus.once('ping', () => count++);
      bus.emit('ping', {});
      bus.emit('ping', {});
      assert.equal(count, 1);
    });
    it('passes payload for once handler', () => {
      const bus = new EventBus();
      let val: unknown;
      bus.once('msg', (p) => { val = p; });
      bus.emit('msg', 'hello');
      assert.equal(val, 'hello');
    });
  });

  describe('listenerCount', () => {
    it('returns 0 for unknown event', () => {
      const bus = new EventBus();
      assert.equal(bus.listenerCount('x'), 0);
    });
    it('returns correct count', () => {
      const bus = new EventBus();
      bus.on('e', () => {});
      bus.on('e', () => {});
      assert.equal(bus.listenerCount('e'), 2);
    });
    it('decreases after off', () => {
      const bus = new EventBus();
      const h = () => {};
      bus.on('e', h);
      bus.off('e', h);
      assert.equal(bus.listenerCount('e'), 0);
    });
  });
});
