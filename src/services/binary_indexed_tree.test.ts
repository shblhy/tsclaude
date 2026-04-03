import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { BinaryIndexedTree } from './binary_indexed_tree.ts';

describe('BinaryIndexedTree', () => {
  it('starts with all zeros', () => {
    const bit = new BinaryIndexedTree(5);
    assert.equal(bit.query(5), 0);
  });

  it('update and query prefix sum', () => {
    const bit = new BinaryIndexedTree(5);
    bit.update(1, 3);
    bit.update(3, 2);
    bit.update(5, 1);
    assert.equal(bit.query(3), 5); // 3 + 0 + 2
    assert.equal(bit.query(5), 6);
  });

  it('rangeQuery returns sum of interval', () => {
    const bit = BinaryIndexedTree.fromArray([1, 2, 3, 4, 5]);
    assert.equal(bit.rangeQuery(2, 4), 9); // 2+3+4
  });

  it('fromArray builds correctly', () => {
    const bit = BinaryIndexedTree.fromArray([1, 2, 3, 4, 5]);
    assert.equal(bit.query(5), 15);
    assert.equal(bit.query(3), 6);
  });

  it('set updates single element', () => {
    const bit = BinaryIndexedTree.fromArray([1, 2, 3, 4, 5]);
    bit.set(3, 10); // change 3 -> 10
    assert.equal(bit.rangeQuery(3, 3), 10);
    assert.equal(bit.query(5), 22); // 1+2+10+4+5
  });

  it('size returns configured size', () => {
    const bit = new BinaryIndexedTree(100);
    assert.equal(bit.size, 100);
  });
});
