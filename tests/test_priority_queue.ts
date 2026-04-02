/**
 * 消息优先级队列测试
 * 按优先级排序的消息队列，支持插入、弹出、peek
 *
 * 运行方式：npx tsx tests/test_priority_queue.ts
 */
import {
  PriorityQueue,
  type QueueItem,
} from '../src/services/priority_queue.js';

let passed = 0;
let failed = 0;

function assert(label: string, ok: boolean, detail?: string) {
  if (ok) { console.log(`  ok ${label}`); passed++; }
  else    { console.log(`  FAIL ${label}${detail ? ': ' + detail : ''}`); failed++; }
}

function runTests() {
  // 测试 1：基础入队出队（高优先级先出）
  {
    const pq = new PriorityQueue<string>();
    pq.enqueue('low', 1);
    pq.enqueue('high', 10);
    pq.enqueue('mid', 5);
    const first = pq.dequeue();
    assert('高优先级先出', first?.value === 'high', `first=${first?.value}`);
  }

  // 测试 2：相同优先级按 FIFO
  {
    const pq = new PriorityQueue<string>();
    pq.enqueue('a', 5);
    pq.enqueue('b', 5);
    pq.enqueue('c', 5);
    const r1 = pq.dequeue();
    const r2 = pq.dequeue();
    assert('FIFO-第一个a', r1?.value === 'a', `r1=${r1?.value}`);
    assert('FIFO-第二个b', r2?.value === 'b', `r2=${r2?.value}`);
  }

  // 测试 3：空队列 dequeue 返回 undefined
  {
    const pq = new PriorityQueue<string>();
    const result = pq.dequeue();
    assert('空队列-undefined', result === undefined);
  }

  // 测试 4：peek 不移除元素
  {
    const pq = new PriorityQueue<string>();
    pq.enqueue('test', 10);
    const p1 = pq.peek();
    const p2 = pq.peek();
    assert('peek-不移除', p1?.value === 'test' && p2?.value === 'test');
    assert('peek-size不变', pq.size() === 1);
  }

  // 测试 5：size 和 isEmpty
  {
    const pq = new PriorityQueue<number>();
    assert('初始-isEmpty', pq.isEmpty() === true);
    pq.enqueue(1, 1);
    pq.enqueue(2, 2);
    assert('size-2', pq.size() === 2);
    assert('非空-not isEmpty', pq.isEmpty() === false);
  }

  // 测试 6：clear 清空队列
  {
    const pq = new PriorityQueue<string>();
    pq.enqueue('a', 1);
    pq.enqueue('b', 2);
    pq.clear();
    assert('clear-isEmpty', pq.isEmpty() === true);
    assert('clear-size=0', pq.size() === 0);
  }

  // 测试 7：负优先级（数值越大优先级越高）
  {
    const pq = new PriorityQueue<string>();
    pq.enqueue('neg', -10);
    pq.enqueue('zero', 0);
    pq.enqueue('pos', 10);
    const first = pq.dequeue();
    assert('负优先级-pos最高', first?.value === 'pos', `first=${first?.value}`);
  }

  // 测试 8：toArray 返回按优先级排序的数组
  {
    const pq = new PriorityQueue<string>();
    pq.enqueue('low', 1);
    pq.enqueue('high', 10);
    pq.enqueue('mid', 5);
    const arr = pq.toArray();
    assert('toArray-第一个high', arr[0].value === 'high', `arr[0]=${arr[0].value}`);
    assert('toArray-长度3', arr.length === 3);
  }

  // 测试 9：大量元素性能（插入 1000 个）
  {
    const pq = new PriorityQueue<number>();
    for (let i = 0; i < 1000; i++) {
      pq.enqueue(i, Math.random() * 100);
    }
    assert('大量元素-size=1000', pq.size() === 1000);
    const first = pq.dequeue();
    assert('大量元素-dequeue成功', first !== undefined);
  }

  // 测试 10：优先级为浮点数
  {
    const pq = new PriorityQueue<string>();
    pq.enqueue('a', 1.5);
    pq.enqueue('b', 1.6);
    pq.enqueue('c', 1.4);
    const first = pq.dequeue();
    assert('浮点优先级-b最高', first?.value === 'b', `first=${first?.value}`);
  }

  console.log(`\n结果: ${passed} 通过, ${failed} 失败`);
  process.exit(failed > 0 ? 1 : 0);
}

runTests();
