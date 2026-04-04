import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { Deque } from './deque.ts';

describe('Deque', () => {
  it('pushFront and pushBack add to correct ends', () => {
    const dq = new Deque<number>();
    dq.pushBack(1);
    dq.pushBack(2);
    dq.pushFront(0);
    assert.deepEqual(dq.toArray(), [0, 1, 2]);
  });

  it('popFront removes from front', () => {
    const dq = new Deque<string>();
    dq.pushBack('a');
    dq.pushBack('b');
    assert.equal(dq.popFront(), 'a');
    assert.deepEqual(dq.toArray(), ['b']);
  });

  it('popBack removes from back', () => {
    const dq = new Deque<number>();
    dq.pushBack(10);
    dq.pushBack(20);
    assert.equal(dq.popBack(), 20);
    assert.equal(dq.size(), 1);
  });

  it('peekFront and peekBack do not remove', () => {
    const dq = new Deque<number>();
    dq.pushBack(1);
    dq.pushBack(2);
    assert.equal(dq.peekFront(), 1);
    assert.equal(dq.peekBack(), 2);
    assert.equal(dq.size(), 2);
  });

  it('popFront on empty returns undefined', () => {
    const dq = new Deque<number>();
    assert.equal(dq.popFront(), undefined);
  });

  it('isEmpty works correctly', () => {
    const dq = new Deque<string>();
    assert.equal(dq.isEmpty(), true);
    dq.pushFront('x');
    assert.equal(dq.isEmpty(), false);
  });
});
