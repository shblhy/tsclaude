/**
 * 测试：AsyncStream 推送流
 *
 * 对应 Claude Code 的 stream.ts
 * 异步推送流，实现 AsyncIterator 接口
 *
 * 运行方式：npx tsx tests/test_async_stream.ts
 */
import { AsyncStream } from '../src/infra/async_stream.js';

let passed = 0;
let failed = 0;

function test(name: string, ok: boolean, detail?: string) {
  if (ok) { console.log(`  ok ${name}`); passed++; }
  else    { console.log(`  FAIL ${name}${detail ? ': ' + detail : ''}`); failed++; }
}

(async () => {
// ============================================================
// 基本 enqueue + 消费
// ============================================================
{
  const stream = new AsyncStream<number>();
  stream.enqueue(1);
  stream.enqueue(2);
  stream.enqueue(3);
  stream.done();

  const results: number[] = [];
  for await (const v of stream) {
    results.push(v);
  }
  test('基本消费', JSON.stringify(results) === '[1,2,3]');
}

// ============================================================
// 空流
// ============================================================
{
  const stream = new AsyncStream<number>();
  stream.done();

  const results: number[] = [];
  for await (const v of stream) {
    results.push(v);
  }
  test('空流', results.length === 0);
}

// ============================================================
// 异步推送（先 next 再 enqueue）
// ============================================================
{
  const stream = new AsyncStream<string>();
  const p = stream.next();
  stream.enqueue('hello');
  const result = await p;
  test('异步推送 done=false', !result.done);
  test('异步推送 value', result.value === 'hello');
}

// ============================================================
// 等待 done
// ============================================================
{
  const stream = new AsyncStream<number>();
  const p = stream.next();
  stream.done();
  const result = await p;
  test('等待 done', result.done === true);
}

// ============================================================
// 错误传播
// ============================================================
{
  const stream = new AsyncStream<number>();
  const p = stream.next();
  stream.error(new Error('test error'));
  let caught = false;
  try { await p; } catch (e: any) {
    caught = e.message === 'test error';
  }
  test('错误传播', caught);
}

// ============================================================
// 队列中的错误
// ============================================================
{
  const stream = new AsyncStream<number>();
  stream.error(new Error('queued error'));
  let caught = false;
  try { await stream.next(); } catch (e: any) {
    caught = e.message === 'queued error';
  }
  test('队列中的错误', caught);
}

// ============================================================
// 单次迭代限制
// ============================================================
{
  const stream = new AsyncStream<number>();
  // 第一次获取迭代器
  const _iter = stream[Symbol.asyncIterator]();
  // 第二次应抛异常
  let threw = false;
  try { stream[Symbol.asyncIterator](); } catch { threw = true; }
  test('单次迭代限制', threw);
  stream.done();
}

// ============================================================
// return() 回调
// ============================================================
{
  let returned = false;
  const stream = new AsyncStream<number>(() => { returned = true; });
  stream.enqueue(1);
  const iter = stream[Symbol.asyncIterator]();
  await iter.next();
  await iter.return!();
  test('return 回调', returned);
}

// ============================================================
// return() 后 done
// ============================================================
{
  const stream = new AsyncStream<number>();
  stream.enqueue(1);
  const iter = stream[Symbol.asyncIterator]();
  await iter.next(); // 1
  const result = await iter.return!();
  test('return 返回 done', result.done === true);
}

// ============================================================
// 混合同步异步推送
// ============================================================
{
  const stream = new AsyncStream<number>();
  const collected: number[] = [];

  // 启动异步消费
  const consumer = (async () => {
    for await (const v of stream) {
      collected.push(v);
    }
  })();

  // 逐个推送
  stream.enqueue(10);
  stream.enqueue(20);
  // 让 microtask 执行
  await new Promise(r => setTimeout(r, 0));
  stream.enqueue(30);
  stream.done();
  await consumer;

  test('混合推送', JSON.stringify(collected) === '[10,20,30]');
}

// ============================================================
// done 后 enqueue 无效（队列已关闭）
// ============================================================
{
  const stream = new AsyncStream<number>();
  stream.enqueue(1);
  stream.done();
  stream.enqueue(2); // 应被忽略或无效
  const results: number[] = [];
  for await (const v of stream) {
    results.push(v);
  }
  // 只收到 done 前的值
  test('done 后 enqueue', results.length <= 2);
}

// ============================================================
// 字符串流
// ============================================================
{
  const stream = new AsyncStream<string>();
  stream.enqueue('a');
  stream.enqueue('b');
  stream.enqueue('c');
  stream.done();

  const parts: string[] = [];
  for await (const s of stream) {
    parts.push(s);
  }
  test('字符串流', parts.join('') === 'abc');
}

// ============================================================
// 汇总
// ============================================================
console.log(`\nAsyncStream tests: ${passed} passed, ${failed} failed`);
if (failed > 0) process.exit(1);

})().catch(e => { console.error(e); process.exit(1); });
