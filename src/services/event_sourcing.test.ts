/**
 * EventSourcing 单元测试
 */

import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { EventStore, EventSourcingAggregate } from './event_sourcing.js';

describe('EventStore', () => {
  it('追加事件并获取', () => {
    const store = new EventStore();
    store.append('order-1', { type: 'OrderCreated', payload: { amount: 100 } });
    store.append('order-1', { type: 'OrderPaid', payload: { method: 'card' } });
    const events = store.getEvents('order-1');
    assert.equal(events.length, 2);
    assert.equal(events[0].type, 'OrderCreated');
    assert.equal(events[1].type, 'OrderPaid');
  });

  it('不存在的聚合返回空数组', () => {
    const store = new EventStore();
    assert.deepEqual(store.getEvents('nonexistent'), []);
  });

  it('getAllAggregateIds 返回所有聚合 ID', () => {
    const store = new EventStore();
    store.append('order-1', { type: 'Created', payload: {} });
    store.append('order-2', { type: 'Created', payload: {} });
    const ids = store.getAllAggregateIds();
    assert.ok(ids.includes('order-1'));
    assert.ok(ids.includes('order-2'));
  });

  it('事件包含自动生成的版本号', () => {
    const store = new EventStore();
    store.append('agg-1', { type: 'E1', payload: {} });
    store.append('agg-1', { type: 'E2', payload: {} });
    const events = store.getEvents('agg-1');
    assert.equal(events[0].version, 1);
    assert.equal(events[1].version, 2);
  });

  it('getEventsFromVersion 获取指定版本后的事件', () => {
    const store = new EventStore();
    store.append('agg-1', { type: 'E1', payload: {} });
    store.append('agg-1', { type: 'E2', payload: {} });
    store.append('agg-1', { type: 'E3', payload: {} });
    const events = store.getEventsFromVersion('agg-1', 2);
    assert.equal(events.length, 2);
    assert.equal(events[0].type, 'E2');
  });
});

describe('EventSourcingAggregate', () => {
  it('通过重播事件重建状态', () => {
    const store = new EventStore();
    store.append('account-1', { type: 'AccountOpened', payload: { balance: 1000 } });
    store.append('account-1', { type: 'MoneyDeposited', payload: { amount: 500 } });

    const aggregate = new EventSourcingAggregate('account-1', store, (state: any, event: any) => {
      if (event.type === 'AccountOpened') return { balance: event.payload.balance };
      if (event.type === 'MoneyDeposited') return { balance: (state?.balance ?? 0) + event.payload.amount };
      return state;
    });

    const state = aggregate.getState();
    assert.equal(state.balance, 1500);
  });

  it('初始状态为 null', () => {
    const store = new EventStore();
    const aggregate = new EventSourcingAggregate('new-agg', store, (s: any) => s);
    assert.equal(aggregate.getState(), null);
  });
});
