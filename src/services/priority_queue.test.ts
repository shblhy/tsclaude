/**
 * TDD: PriorityQueue 测试
 *
 * 覆盖：
 * - enqueue/dequeue 基本出队顺序（高优先级先出）
 * - 相同优先级按 FIFO 顺序
 * - dequeue 空队列返回 undefined
 * - peek 查看队首不移除元素
 * - peek 空队列返回 undefined
 * - size 返回当前元素数量
 * - isEmpty 空/非空判断
 * - clear 清空队列
 * - toArray 返回按优先级排序的快照
 * - toArray 不改变队列状态
 * - 单元素 enqueue/dequeue
 */
import { describe, it, expect } from 'vitest';
import { PriorityQueue } from './priority_queue';

describe('PriorityQueue.dequeue priority order', () => {
  it('dequeues higher priority first', () => {
    const q = new PriorityQueue<string>();
    q.enqueue('low', 1);
    q.enqueue('high', 10);
    q.enqueue('medium', 5);
    expect(q.dequeue()!.value).toBe('high');
    expect(q.dequeue()!.value).toBe('medium');
    expect(q.dequeue()!.value).toBe('low');
  });

  it('returns undefined when dequeue empty queue', () => {
    const q = new PriorityQueue<string>();
    expect(q.dequeue()).toBeUndefined();
  });

  it('handles single element enqueue/dequeue', () => {
    const q = new PriorityQueue<number>();
    q.enqueue(42, 5);
    const item = q.dequeue();
    expect(item).not.toBeUndefined();
    expect(item!.value).toBe(42);
    expect(item!.priority).toBe(5);
    expect(q.dequeue()).toBeUndefined();
  });
});

describe('PriorityQueue FIFO for equal priority', () => {
  it('same priority preserves insertion order', () => {
    const q = new PriorityQueue<string>();
    q.enqueue('first', 5);
    q.enqueue('second', 5);
    q.enqueue('third', 5);
    expect(q.dequeue()!.value).toBe('first');
    expect(q.dequeue()!.value).toBe('second');
    expect(q.dequeue()!.value).toBe('third');
  });
});

describe('PriorityQueue.peek', () => {
  it('returns highest priority item without removing', () => {
    const q = new PriorityQueue<string>();
    q.enqueue('a', 1);
    q.enqueue('b', 10);
    const top = q.peek();
    expect(top!.value).toBe('b');
    expect(q.size()).toBe(2); // still 2 items
  });

  it('returns undefined when peek empty queue', () => {
    const q = new PriorityQueue<string>();
    expect(q.peek()).toBeUndefined();
  });

  it('peek does not remove the item', () => {
    const q = new PriorityQueue<number>();
    q.enqueue(99, 10);
    q.peek();
    q.peek();
    expect(q.size()).toBe(1);
    expect(q.dequeue()!.value).toBe(99);
  });
});

describe('PriorityQueue.size and isEmpty', () => {
  it('size returns 0 for empty queue', () => {
    const q = new PriorityQueue<string>();
    expect(q.size()).toBe(0);
  });

  it('size increases after enqueue', () => {
    const q = new PriorityQueue<string>();
    q.enqueue('a', 1);
    expect(q.size()).toBe(1);
    q.enqueue('b', 2);
    expect(q.size()).toBe(2);
  });

  it('size decreases after dequeue', () => {
    const q = new PriorityQueue<string>();
    q.enqueue('a', 1);
    q.enqueue('b', 2);
    q.dequeue();
    expect(q.size()).toBe(1);
  });

  it('isEmpty returns true for empty queue', () => {
    const q = new PriorityQueue<string>();
    expect(q.isEmpty()).toBe(true);
  });

  it('isEmpty returns false after enqueue', () => {
    const q = new PriorityQueue<string>();
    q.enqueue('a', 1);
    expect(q.isEmpty()).toBe(false);
  });

  it('isEmpty returns true after draining all items', () => {
    const q = new PriorityQueue<string>();
    q.enqueue('a', 1);
    q.dequeue();
    expect(q.isEmpty()).toBe(true);
  });
});

describe('PriorityQueue.clear', () => {
  it('makes queue empty', () => {
    const q = new PriorityQueue<string>();
    q.enqueue('a', 1);
    q.enqueue('b', 2);
    q.clear();
    expect(q.isEmpty()).toBe(true);
    expect(q.size()).toBe(0);
  });

  it('can enqueue after clear', () => {
    const q = new PriorityQueue<string>();
    q.enqueue('old', 1);
    q.clear();
    q.enqueue('new', 10);
    expect(q.dequeue()!.value).toBe('new');
  });
});

describe('PriorityQueue.toArray', () => {
  it('returns items sorted by priority descending', () => {
    const q = new PriorityQueue<string>();
    q.enqueue('low', 1);
    q.enqueue('high', 10);
    q.enqueue('mid', 5);
    const arr = q.toArray();
    expect(arr[0].value).toBe('high');
    expect(arr[1].value).toBe('mid');
    expect(arr[2].value).toBe('low');
  });

  it('does not change queue state', () => {
    const q = new PriorityQueue<string>();
    q.enqueue('a', 1);
    q.enqueue('b', 10);
    q.toArray();
    expect(q.size()).toBe(2);
    expect(q.dequeue()!.value).toBe('b');
  });

  it('returns empty array for empty queue', () => {
    const q = new PriorityQueue<string>();
    expect(q.toArray()).toHaveLength(0);
  });
});
