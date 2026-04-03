import { describe, it, expect, beforeEach } from 'bun:test';
import { EventBus } from './event_bus.js';

describe('EventBus', () => {
  let bus: EventBus;

  beforeEach(() => {
    bus = new EventBus();
  });

  it('publishes and receives events', () => {
    const received: string[] = [];
    bus.on('test', (data: string) => received.push(data));
    bus.emit('test', 'hello');
    expect(received).toEqual(['hello']);
  });

  it('supports multiple subscribers', () => {
    let count = 0;
    bus.on('evt', () => count++);
    bus.on('evt', () => count++);
    bus.emit('evt');
    expect(count).toBe(2);
  });

  it('removes listener on unsubscribe', () => {
    let called = false;
    const off = bus.on('event', () => { called = true; });
    off();
    bus.emit('event');
    expect(called).toBe(false);
  });

  it('supports once listeners', () => {
    let count = 0;
    bus.once('event', () => count++);
    bus.emit('event');
    bus.emit('event');
    expect(count).toBe(1);
  });

  it('lists registered event names', () => {
    bus.on('a', () => {});
    bus.on('b', () => {});
    const events = bus.eventNames();
    expect(events).toContain('a');
    expect(events).toContain('b');
  });
});
