import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { EventSourcingStore } from './event_sourcing_store.ts';

describe('EventSourcingStore', () => {
  it('starts with empty event log', () => {
    const store = new EventSourcingStore();
    assert.equal(store.getEvents().length, 0);
  });

  it('appends events', () => {
    const store = new EventSourcingStore();
    store.append({ type: 'UserCreated', payload: { id: '1', name: 'Alice' } });
    store.append({ type: 'UserUpdated', payload: { id: '1', name: 'Bob' } });
    assert.equal(store.getEvents().length, 2);
  });

  it('events have sequential version numbers', () => {
    const store = new EventSourcingStore();
    store.append({ type: 'A', payload: {} });
    store.append({ type: 'B', payload: {} });
    const events = store.getEvents();
    assert.equal(events[0].version, 1);
    assert.equal(events[1].version, 2);
  });

  it('getEventsFrom returns events from specified version', () => {
    const store = new EventSourcingStore();
    store.append({ type: 'A', payload: {} });
    store.append({ type: 'B', payload: {} });
    store.append({ type: 'C', payload: {} });
    const events = store.getEventsFrom(2);
    assert.equal(events.length, 2);
    assert.equal(events[0].type, 'B');
  });

  it('replay applies events to initial state', () => {
    const store = new EventSourcingStore();
    store.append({ type: 'increment', payload: {} });
    store.append({ type: 'increment', payload: {} });
    store.append({ type: 'decrement', payload: {} });
    const state = store.replay(0, (acc, event) => {
      if (event.type === 'increment') return acc + 1;
      if (event.type === 'decrement') return acc - 1;
      return acc;
    });
    assert.equal(state, 1);
  });

  it('getLatestVersion returns current version', () => {
    const store = new EventSourcingStore();
    assert.equal(store.getLatestVersion(), 0);
    store.append({ type: 'E', payload: {} });
    assert.equal(store.getLatestVersion(), 1);
  });

  it('events are immutable snapshots', () => {
    const store = new EventSourcingStore();
    const payload = { value: 42 };
    store.append({ type: 'X', payload });
    payload.value = 99;
    assert.equal(store.getEvents()[0].payload.value, 42);
  });
});
