import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { Deque } from './deque.ts';

describe('Deque', () => {
  it('starts empty', () => {
    const d = new Deque<number>();
    assert.equal(d.isEmpty(), true);
    assert.equal(d.size, 0);
  });

  it('pushBack and popFront (FIFO)', () => {
    const d = new Deque<number>();
    d.pushBack(1); d.pushBack(2); d.pushBack(3);
    assert.equal(d.popFront(), 1);
    assert.equal(d.popFront(), 2);
  });

  it('pushFront and popFront (LIFO from front)', () => {
    const d = new Deque<number>();
    d.pushFront(1); d.pushFront(2); d.pushFront(3);
    assert.equal(d.popFront(), 3);
  });

  it('popBack removes from rear', () => {
    const d = new Deque<number>();
    d.pushBack(1); d.pushBack(2); d.pushBack(3);
    assert.equal(d.popBack(), 3);
    assert.equal(d.size, 2);
  });

  it('peekFront and peekBack do not remove', () => {
    const d = new Deque<number>();
    d.pushBack(10); d.pushBack(20);
    assert.equal(d.peekFront(), 10);
    assert.equal(d.peekBack(), 20);
    assert.equal(d.size, 2);
  });

  it('at returns correct elements', () => {
    const d = new Deque<string>();
    d.pushBack('a'); d.pushBack('b'); d.pushBack('c');
    assert.equal(d.at(0), 'a');
    assert.equal(d.at(2), 'c');
    assert.equal(d.at(-1), 'c');
  });

  it('clear empties deque', () => {
    const d = new Deque<number>();
    d.pushBack(1); d.pushBack(2);
    d.clear();
    assert.equal(d.isEmpty(), true);
  });

  it('toArray preserves order', () => {
    const d = new Deque<number>();
    d.pushBack(1); d.pushBack(2); d.pushBack(3);
    assert.deepEqual(d.toArray(), [1, 2, 3]);
  });
});
