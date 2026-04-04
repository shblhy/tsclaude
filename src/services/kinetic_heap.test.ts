import { strict as assert } from 'assert';
import { test } from 'node:test';
import { KineticHeap } from './kinetic_heap.ts';

test('get max at time 0', () => {
  const kh = new KineticHeap();
  kh.insert(1, 10, 1);
  kh.insert(2, 5, 3);
  kh.insert(3, 8, 2);
  const max = kh.getMax(0);
  assert.equal(max?.id, 1); // pos=10 at t=0
});

test('get max changes over time', () => {
  const kh = new KineticHeap();
  kh.insert(1, 10, 0); // stays at 10
  kh.insert(2, 0, 5);  // grows at rate 5
  const maxAt0 = kh.getMax(0);
  const maxAt4 = kh.getMax(4);
  assert.equal(maxAt0?.id, 1); // 10 > 0
  assert.equal(maxAt4?.id, 2); // 20 > 10
});

test('getValue returns correct linear value', () => {
  const kh = new KineticHeap();
  kh.insert(1, 5, 2);
  assert.equal(kh.getValue(1, 3), 11); // 5 + 2*3
});

test('size is correct', () => {
  const kh = new KineticHeap();
  kh.insert(1, 0, 1);
  kh.insert(2, 1, 2);
  assert.equal(kh.size, 2);
});
