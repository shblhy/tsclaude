import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { PersistentDeque } from './persistent_deque.js';

describe('PersistentDeque', () => {
  it('creates empty deque', () => {
    const dq = PersistentDeque.empty<number>();
    assert.equal(dq.size(), 0);
    assert.equal(dq.isEmpty(), true);
  });

  it('pushFront returns new version', () => {
    const d0 = PersistentDeque.empty<number>();
    const d1 = d0.pushFront(1);
    const d2 = d1.pushFront(2);
    assert.equal(d0.size(), 0);
    assert.equal(d1.size(), 1);
    assert.equal(d2.size(), 2);
  });

  it('pushBack returns new version', () => {
    const d0 = PersistentDeque.empty<number>();
    const d1 = d0.pushBack(1);
    const d2 = d1.pushBack(2);
    assert.equal(d0.size(), 0);
    assert.equal(d2.size(), 2);
  });

  it('peekFront returns first element', () => {
    const dq = PersistentDeque.empty<number>().pushBack(1).pushBack(2).pushBack(3);
    assert.equal(dq.peekFront(), 1);
  });

  it('peekBack returns last element', () => {
    const dq = PersistentDeque.empty<number>().pushBack(1).pushBack(2).pushBack(3);
    assert.equal(dq.peekBack(), 3);
  });

  it('popFront returns new deque without first', () => {
    const d1 = PersistentDeque.empty<number>().pushBack(1).pushBack(2).pushBack(3);
    const d2 = d1.popFront();
    assert.equal(d2.size(), 2);
    assert.equal(d2.peekFront(), 2);
    assert.equal(d1.size(), 3); // original unchanged
  });

  it('popBack returns new deque without last', () => {
    const d1 = PersistentDeque.empty<number>().pushBack(1).pushBack(2).pushBack(3);
    const d2 = d1.popBack();
    assert.equal(d2.size(), 2);
    assert.equal(d2.peekBack(), 2);
  });

  it('toArray returns elements in order', () => {
    const dq = PersistentDeque.empty<number>().pushBack(1).pushBack(2).pushBack(3);
    assert.deepEqual(dq.toArray(), [1, 2, 3]);
  });

  it('pushFront then toArray', () => {
    const dq = PersistentDeque.empty<number>().pushFront(3).pushFront(2).pushFront(1);
    assert.deepEqual(dq.toArray(), [1, 2, 3]);
  });

  it('throws on peekFront of empty', () => {
    assert.throws(() => PersistentDeque.empty<number>().peekFront());
  });

  it('throws on popFront of empty', () => {
    assert.throws(() => PersistentDeque.empty<number>().popFront());
  });
});
