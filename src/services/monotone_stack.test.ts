import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { MonotoneStack, nextGreaterElement, largestRectangleInHistogram } from './monotone_stack.js';

describe('MonotoneStack', () => {
  it('should maintain monotone increasing stack', () => {
    const ms = new MonotoneStack<number>((a, b) => a <= b);
    ms.push(3);
    ms.push(1);
    ms.push(4);
    ms.push(1);
    ms.push(5);
    assert.equal(ms.top(), 5);
    assert.equal(ms.size(), 3); // [1, 1, 5] - stack with shouldKeep a<=b
  });

  it('should find next greater element', () => {
    const nums = [2, 1, 2, 4, 3];
    const result = nextGreaterElement(nums);
    assert.deepEqual(result, [4, 2, 4, -1, -1]);
  });

  it('should compute largest rectangle in histogram', () => {
    const heights = [2, 1, 5, 6, 2, 3];
    assert.equal(largestRectangleInHistogram(heights), 10);
  });

  it('should handle empty array for nextGreaterElement', () => {
    assert.deepEqual(nextGreaterElement([]), []);
  });

  it('should handle single element histogram', () => {
    assert.equal(largestRectangleInHistogram([5]), 5);
  });

  it('should pop until predicate satisfied', () => {
    // shouldKeep(existing, incoming): keep existing if existing >= incoming (decreasing stack)
    const ms = new MonotoneStack<number>((a, b) => a >= b);
    ms.push(5);
    ms.push(3);
    ms.push(7); // 5 >= 7? no, pop 5; 3 >= 7? no, pop 3; push 7
    assert.equal(ms.top(), 7);
    assert.equal(ms.size(), 1);
  });
});
