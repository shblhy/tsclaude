/**
 * ObserverPattern 单元测试
 */

import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { Observable } from './observer_pattern.js';

describe('Observable', () => {
  it('subscribe 接收 next 通知', () => {
    const obs = new Observable<number>();
    const received: number[] = [];
    obs.subscribe({ next: v => received.push(v) });
    obs.emit(1);
    obs.emit(2);
    obs.emit(3);
    assert.deepEqual(received, [1, 2, 3]);
  });

  it('多个订阅者都能接收通知', () => {
    const obs = new Observable<string>();
    const a: string[] = [];
    const b: string[] = [];
    obs.subscribe({ next: v => a.push(v) });
    obs.subscribe({ next: v => b.push(v) });
    obs.emit('hello');
    assert.deepEqual(a, ['hello']);
    assert.deepEqual(b, ['hello']);
  });

  it('unsubscribe 取消订阅后不再接收', () => {
    const obs = new Observable<number>();
    const received: number[] = [];
    const sub = obs.subscribe({ next: v => received.push(v) });
    obs.emit(1);
    sub.unsubscribe();
    obs.emit(2);
    assert.deepEqual(received, [1]);
  });

  it('error 通知触发 error 回调', () => {
    const obs = new Observable<number>();
    let errorMsg = '';
    obs.subscribe({ next: () => {}, error: e => { errorMsg = e.message; } });
    obs.error(new Error('something went wrong'));
    assert.equal(errorMsg, 'something went wrong');
  });

  it('complete 通知触发 complete 回调', () => {
    const obs = new Observable<number>();
    let done = false;
    obs.subscribe({ next: () => {}, complete: () => { done = true; } });
    obs.complete();
    assert.equal(done, true);
  });

  it('complete 后 emit 不再触发订阅者', () => {
    const obs = new Observable<number>();
    const received: number[] = [];
    obs.subscribe({ next: v => received.push(v) });
    obs.complete();
    obs.emit(99);
    assert.deepEqual(received, []);
  });

  it('subscriberCount 返回当前订阅数', () => {
    const obs = new Observable<number>();
    assert.equal(obs.subscriberCount, 0);
    const s1 = obs.subscribe({ next: () => {} });
    const s2 = obs.subscribe({ next: () => {} });
    assert.equal(obs.subscriberCount, 2);
    s1.unsubscribe();
    assert.equal(obs.subscriberCount, 1);
  });
});
