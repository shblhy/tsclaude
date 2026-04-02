/**
 * 测试：TaskQueue - 异步任务队列
 *
 * Cycle 45：并发控制、优先级、取消、drain 等待
 */

import { TaskQueue, type QueuedTask } from '../src/infra/task_queue.js';

let passed = 0;
let failed = 0;

function assert(condition: boolean, msg: string): void {
  if (condition) { passed++; } else { failed++; console.error(`  FAIL: ${msg}`); }
}

function assertEq<T>(actual: T, expected: T, msg: string): void {
  if (actual === expected) { passed++; } else { failed++; console.error(`  FAIL: ${msg} — got ${JSON.stringify(actual)}, expected ${JSON.stringify(expected)}`); }
}

async function runTests() {

// ── 基本执行 ──

console.log('基本执行');

{
  const queue = new TaskQueue({ concurrency: 1 });
  const results: number[] = [];

  await queue.add(async () => { results.push(1); });
  await queue.add(async () => { results.push(2); });
  await queue.drain();

  assertEq(results.length, 2, '两个任务执行');
  assertEq(results[0], 1, '第一个');
  assertEq(results[1], 2, '第二个');
}

// ── 并发控制 ──

console.log('并发控制');

{
  const queue = new TaskQueue({ concurrency: 2 });
  let maxConcurrent = 0;
  let current = 0;

  const makeTask = () => async () => {
    current++;
    if (current > maxConcurrent) maxConcurrent = current;
    await new Promise(r => setTimeout(r, 30));
    current--;
  };

  queue.add(makeTask());
  queue.add(makeTask());
  queue.add(makeTask());
  queue.add(makeTask());
  await queue.drain();

  assert(maxConcurrent <= 2, `并发不超过 2，实际 ${maxConcurrent}`);
  assert(maxConcurrent >= 2, `并发达到 2，实际 ${maxConcurrent}`);
}

{
  const queue = new TaskQueue({ concurrency: 1 });
  let maxConcurrent = 0;
  let current = 0;

  const makeTask = () => async () => {
    current++;
    if (current > maxConcurrent) maxConcurrent = current;
    await new Promise(r => setTimeout(r, 10));
    current--;
  };

  queue.add(makeTask());
  queue.add(makeTask());
  queue.add(makeTask());
  await queue.drain();

  assertEq(maxConcurrent, 1, '串行执行');
}

// ── 错误处理 ──

console.log('错误处理');

{
  const queue = new TaskQueue({ concurrency: 1 });
  const results: string[] = [];

  queue.add(async () => { results.push('a'); });
  queue.add(async () => { throw new Error('fail'); });
  queue.add(async () => { results.push('c'); });
  await queue.drain();

  // 错误任务不应阻止后续任务
  assert(results.includes('a'), '错误前的任务执行');
  assert(results.includes('c'), '错误后的任务继续');
}

// ── 队列大小 ──

console.log('队列大小');

{
  const queue = new TaskQueue({ concurrency: 1 });
  assertEq(queue.size, 0, '初始大小为 0');
  assertEq(queue.running, 0, '初始运行为 0');

  const resolve1: { fn?: () => void } = {};
  queue.add(() => new Promise<void>(r => { resolve1.fn = r; }));

  // 给一点时间让任务启动
  await new Promise(r => setTimeout(r, 5));

  assertEq(queue.running, 1, '一个运行中');

  queue.add(async () => {});
  assertEq(queue.size, 1, '一个等待中');

  resolve1.fn!();
  await queue.drain();

  assertEq(queue.size, 0, '清空后大小为 0');
  assertEq(queue.running, 0, '清空后运行为 0');
}

// ── 优先级 ──

console.log('优先级');

{
  const queue = new TaskQueue({ concurrency: 1 });
  const order: string[] = [];

  // 先暂停队列，让任务排队
  const blocker = new Promise<void>(r => setTimeout(r, 50));
  queue.add(async () => { await blocker; });

  queue.add(async () => { order.push('low'); }, { priority: 0 });
  queue.add(async () => { order.push('high'); }, { priority: 10 });
  queue.add(async () => { order.push('medium'); }, { priority: 5 });

  await queue.drain();

  assertEq(order[0], 'high', '高优先级先执行');
  assertEq(order[1], 'medium', '中优先级其次');
  assertEq(order[2], 'low', '低优先级最后');
}

// ── 取消 ──

console.log('取消');

{
  const queue = new TaskQueue({ concurrency: 1 });
  const results: string[] = [];

  const blocker = new Promise<void>(r => setTimeout(r, 50));
  queue.add(async () => { await blocker; });

  const id = queue.add(async () => { results.push('should-cancel'); });
  queue.add(async () => { results.push('after-cancel'); });

  const cancelled = queue.cancel(id);
  assertEq(cancelled, true, '取消成功');

  await queue.drain();

  assert(!results.includes('should-cancel'), '被取消的任务未执行');
  assert(results.includes('after-cancel'), '后续任务正常');
}

{
  const queue = new TaskQueue({ concurrency: 1 });
  const cancelled = queue.cancel('nonexistent');
  assertEq(cancelled, false, '取消不存在的任务返回 false');
}

// ── drain 空队列 ──

console.log('drain 空队列');

{
  const queue = new TaskQueue({ concurrency: 1 });
  await queue.drain(); // 不应阻塞
  assert(true, '空队列 drain 不阻塞');
}

// ── onError 回调 ──

console.log('onError 回调');

{
  const errors: Error[] = [];
  const queue = new TaskQueue({
    concurrency: 1,
    onError: (err) => { errors.push(err); },
  });

  queue.add(async () => { throw new Error('test error'); });
  await queue.drain();

  assertEq(errors.length, 1, '错误回调被调用');
  assertEq(errors[0].message, 'test error', '错误信息正确');
}

// ── clear ──

console.log('clear');

{
  const queue = new TaskQueue({ concurrency: 1 });
  const results: string[] = [];

  const blocker = new Promise<void>(r => setTimeout(r, 50));
  queue.add(async () => { await blocker; });

  queue.add(async () => { results.push('a'); });
  queue.add(async () => { results.push('b'); });

  const cleared = queue.clear();
  assertEq(cleared, 2, '清除了 2 个等待任务');

  await queue.drain();
  assertEq(results.length, 0, '清除后的任务未执行');
}

} // end runTests

runTests().then(() => {
  console.log(`\n结果: ${passed} passed, ${failed} failed`);
  process.exit(failed > 0 ? 1 : 0);
}).catch(e => {
  console.error('测试异常:', e);
  process.exit(1);
});
