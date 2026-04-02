import { describe, it } from 'node:test';
import assert from 'node:assert';
import { AsyncQueue } from './async_queue';

describe('AsyncQueue', () => {
  it('should enqueue and dequeue items', async () => {
    const queue = new AsyncQueue<number>();
    queue.enqueue(1);
    queue.enqueue(2);

    assert.strictEqual(await queue.dequeue(), 1);
    assert.strictEqual(await queue.dequeue(), 2);
  });

  it('should wait for items when empty', async () => {
    const queue = new AsyncQueue<string>();

    const promise = queue.dequeue();
    queue.enqueue('hello');

    assert.strictEqual(await promise, 'hello');
  });

  it('should handle multiple waiting consumers', async () => {
    const queue = new AsyncQueue<number>();

    const p1 = queue.dequeue();
    const p2 = queue.dequeue();

    queue.enqueue(10);
    queue.enqueue(20);

    assert.strictEqual(await p1, 10);
    assert.strictEqual(await p2, 20);
  });

  it('should report size correctly', () => {
    const queue = new AsyncQueue<number>();
    assert.strictEqual(queue.size(), 0);

    queue.enqueue(1);
    assert.strictEqual(queue.size(), 1);

    queue.enqueue(2);
    assert.strictEqual(queue.size(), 2);
  });

  it('should check if empty', () => {
    const queue = new AsyncQueue<number>();
    assert.strictEqual(queue.isEmpty(), true);

    queue.enqueue(1);
    assert.strictEqual(queue.isEmpty(), false);
  });

  it('should clear all items', async () => {
    const queue = new AsyncQueue<number>();
    queue.enqueue(1);
    queue.enqueue(2);

    queue.clear();
    assert.strictEqual(queue.size(), 0);
    assert.strictEqual(queue.isEmpty(), true);
  });
});
