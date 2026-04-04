/**
 * MonotoneStack: stack maintaining monotone order by popping elements
 * that violate the given predicate before each push.
 * shouldKeep(existing, incoming) returns true if existing should stay.
 */
export class MonotoneStack<T> {
  private stack: T[] = [];

  constructor(private readonly shouldKeep: (existing: T, incoming: T) => boolean) {}

  push(value: T): void {
    while (this.stack.length > 0 && !this.shouldKeep(this.stack[this.stack.length - 1], value)) {
      this.stack.pop();
    }
    this.stack.push(value);
  }

  pop(): T | undefined {
    return this.stack.pop();
  }

  top(): T | undefined {
    return this.stack[this.stack.length - 1];
  }

  size(): number {
    return this.stack.length;
  }

  isEmpty(): boolean {
    return this.stack.length === 0;
  }

  toArray(): T[] {
    return [...this.stack];
  }
}

/**
 * Returns for each element the next greater element to its right, or -1 if none.
 */
export function nextGreaterElement(nums: number[]): number[] {
  const result = new Array(nums.length).fill(-1);
  const stack: number[] = []; // indices
  for (let i = 0; i < nums.length; i++) {
    while (stack.length > 0 && nums[stack[stack.length - 1]] < nums[i]) {
      const idx = stack.pop()!;
      result[idx] = nums[i];
    }
    stack.push(i);
  }
  return result;
}

/**
 * Largest rectangle in histogram using monotone stack. O(n) time.
 */
export function largestRectangleInHistogram(heights: number[]): number {
  const stack: number[] = []; // indices
  let maxArea = 0;
  const n = heights.length;
  for (let i = 0; i <= n; i++) {
    const h = i === n ? 0 : heights[i];
    while (stack.length > 0 && heights[stack[stack.length - 1]] > h) {
      const height = heights[stack.pop()!];
      const width = stack.length === 0 ? i : i - stack[stack.length - 1] - 1;
      maxArea = Math.max(maxArea, height * width);
    }
    stack.push(i);
  }
  return maxArea;
}
