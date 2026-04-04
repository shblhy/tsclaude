import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { LinkedList } from './linked_list.ts';

describe('LinkedList', () => {
  it('starts empty', () => {
    const list = new LinkedList<number>();
    assert.equal(list.size(), 0);
    assert.equal(list.isEmpty(), true);
  });

  it('pushBack and toArray', () => {
    const list = new LinkedList<number>();
    list.pushBack(1);
    list.pushBack(2);
    list.pushBack(3);
    assert.deepEqual(list.toArray(), [1, 2, 3]);
  });

  it('pushFront prepends elements', () => {
    const list = new LinkedList<number>();
    list.pushBack(2);
    list.pushFront(1);
    assert.deepEqual(list.toArray(), [1, 2]);
  });

  it('popFront removes first element', () => {
    const list = new LinkedList<number>();
    list.pushBack(10);
    list.pushBack(20);
    assert.equal(list.popFront(), 10);
    assert.equal(list.size(), 1);
  });

  it('popBack removes last element', () => {
    const list = new LinkedList<number>();
    list.pushBack(10);
    list.pushBack(20);
    assert.equal(list.popBack(), 20);
    assert.equal(list.size(), 1);
  });

  it('popFront returns undefined on empty list', () => {
    const list = new LinkedList<number>();
    assert.equal(list.popFront(), undefined);
  });

  it('peekFront and peekBack without removal', () => {
    const list = new LinkedList<string>();
    list.pushBack('a');
    list.pushBack('b');
    assert.equal(list.peekFront(), 'a');
    assert.equal(list.peekBack(), 'b');
    assert.equal(list.size(), 2);
  });

  it('clear empties the list', () => {
    const list = new LinkedList<number>();
    list.pushBack(1);
    list.pushBack(2);
    list.clear();
    assert.equal(list.isEmpty(), true);
  });
});
