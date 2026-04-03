import { describe, it } from 'node:test';
import assert from 'node:assert';
import { Stack } from './stack';

describe('Stack', () => {
  it('should push and pop items', () => {
    const stack = new Stack<number>();

    stack.push(1);
    stack.push(2);
    stack.push(3);

    assert.strictEqual(stack.pop(), 3);
    assert.strictEqual(stack.pop(), 2);
    assert.strictEqual(stack.pop(), 1);
  });

  it('should return undefined when popping empty stack', () => {
    const stack = new Stack<string>();
    assert.strictEqual(stack.pop(), undefined);
  });

  it('should peek at top item', () => {
    const stack = new Stack<number>();

    stack.push(1);
    stack.push(2);

    assert.strictEqual(stack.peek(), 2);
    assert.strictEqual(stack.peek(), 2);
  });

  it('should check if empty', () => {
    const stack = new Stack<number>();

    assert.strictEqual(stack.isEmpty(), true);
    stack.push(1);
    assert.strictEqual(stack.isEmpty(), false);
    stack.pop();
    assert.strictEqual(stack.isEmpty(), true);
  });

  it('should report size', () => {
    const stack = new Stack<string>();

    assert.strictEqual(stack.size(), 0);
    stack.push('a');
    assert.strictEqual(stack.size(), 1);
    stack.push('b');
    assert.strictEqual(stack.size(), 2);
    stack.pop();
    assert.strictEqual(stack.size(), 1);
  });

  it('should clear all items', () => {
    const stack = new Stack<number>();

    stack.push(1);
    stack.push(2);
    stack.clear();

    assert.strictEqual(stack.isEmpty(), true);
    assert.strictEqual(stack.size(), 0);
  });
});
