import { strict as assert } from 'assert';
import { test } from 'node:test';
import { moAlgorithm, MoState } from './mo_algorithm.ts';

class SumState implements MoState<number> {
  private arr: number[];
  private sum = 0;
  constructor(arr: number[]) { this.arr = arr; }
  add(pos: number): void { this.sum += this.arr[pos]; }
  remove(pos: number): void { this.sum -= this.arr[pos]; }
  getAnswer(): number { return this.sum; }
}

test('range sum queries', () => {
  const arr = [1, 2, 3, 4, 5];
  const state = new SumState(arr);
  const queries = [{ l: 0, r: 2 }, { l: 1, r: 3 }, { l: 2, r: 4 }];
  const results = moAlgorithm(queries, state);
  assert.equal(results[0], 6);
  assert.equal(results[1], 9);
  assert.equal(results[2], 12);
});

test('single element queries', () => {
  const arr = [10, 20, 30];
  const state = new SumState(arr);
  const queries = [{ l: 0, r: 0 }, { l: 1, r: 1 }, { l: 2, r: 2 }];
  const results = moAlgorithm(queries, state);
  assert.deepEqual(results, [10, 20, 30]);
});

test('empty queries return empty array', () => {
  const state = new SumState([1, 2, 3]);
  assert.deepEqual(moAlgorithm([], state), []);
});
