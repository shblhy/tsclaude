/**
 * 测试 Sequential 顺序执行包装器
 *
 * 对应 Claude Code 的 src/utils/sequential.ts
 * 确保并发调用的异步函数按顺序逐个执行
 *
 * 运行方式：npx tsx tests/test_sequential.ts
 */

// ── 测试辅助 ─────────────────────────────────────────────────
let passed = 0;
let failed = 0;
function assert(cond: boolean, msg: string) {
  if (cond) { passed++; }
  else { failed++; console.error(`  FAIL: ${msg}`); }
}

// ── 导入模块 ────────────────────────────────────────────────
async function runTests() {
  const { sequential } = await import('../src/infra/sequential.js');

  // === Test 1: 基本顺序执行 ===
  console.log('Test 1: 基本顺序执行');
  const order1: number[] = [];
  const fn1 = sequential(async (id: number) => {
    order1.push(id);
    await new Promise(r => setTimeout(r, 10));
    return id * 2;
  });
  // 并发发起 3 个调用
  const [r1, r2, r3] = await Promise.all([fn1(1), fn1(2), fn1(3)]);
  assert(r1 === 2, `fn1(1) 应返回 2, 实际 ${r1}`);
  assert(r2 === 4, `fn1(2) 应返回 4, 实际 ${r2}`);
  assert(r3 === 6, `fn1(3) 应返回 6, 实际 ${r3}`);
  assert(order1.join(',') === '1,2,3', `执行顺序应为 1,2,3, 实际 ${order1.join(',')}`);

  // === Test 2: 返回值正确对应 ===
  console.log('Test 2: 返回值正确对应');
  const fn2 = sequential(async (s: string) => {
    await new Promise(r => setTimeout(r, 5));
    return s.toUpperCase();
  });
  const [a, b, c] = await Promise.all([fn2('hello'), fn2('world'), fn2('test')]);
  assert(a === 'HELLO', `应返回 HELLO, 实际 ${a}`);
  assert(b === 'WORLD', `应返回 WORLD, 实际 ${b}`);
  assert(c === 'TEST', `应返回 TEST, 实际 ${c}`);

  // === Test 3: 错误传播 ===
  console.log('Test 3: 错误传播');
  const order3: string[] = [];
  const fn3 = sequential(async (id: number) => {
    order3.push(`start-${id}`);
    await new Promise(r => setTimeout(r, 5));
    if (id === 2) throw new Error('boom');
    order3.push(`end-${id}`);
    return id;
  });
  const p1 = fn3(1);
  const p2 = fn3(2);
  const p3 = fn3(3);
  const v1 = await p1;
  assert(v1 === 1, `fn3(1) 应返回 1`);
  let caught = false;
  try { await p2; } catch (e: any) {
    caught = true;
    assert(e.message === 'boom', `错误消息应为 boom`);
  }
  assert(caught, '第二个调用应抛出错误');
  const v3 = await p3;
  assert(v3 === 3, `fn3(3) 应在错误后继续执行, 返回 3`);

  // === Test 4: 无并发时正常工作 ===
  console.log('Test 4: 无并发时正常工作');
  const fn4 = sequential(async (n: number) => n + 1);
  const r4a = await fn4(10);
  const r4b = await fn4(20);
  assert(r4a === 11, `应返回 11, 实际 ${r4a}`);
  assert(r4b === 21, `应返回 21, 实际 ${r4b}`);

  // === Test 5: 保证不并行执行 ===
  console.log('Test 5: 保证不并行执行');
  let concurrent = 0;
  let maxConcurrent = 0;
  const fn5 = sequential(async () => {
    concurrent++;
    maxConcurrent = Math.max(maxConcurrent, concurrent);
    await new Promise(r => setTimeout(r, 20));
    concurrent--;
  });
  await Promise.all([fn5(), fn5(), fn5(), fn5()]);
  assert(maxConcurrent === 1, `最大并发应为 1, 实际 ${maxConcurrent}`);

  // === Test 6: 空队列后重新添加 ===
  console.log('Test 6: 空队列后重新添加');
  const order6: number[] = [];
  const fn6 = sequential(async (id: number) => {
    order6.push(id);
    await new Promise(r => setTimeout(r, 5));
    return id;
  });
  // 第一批
  await Promise.all([fn6(1), fn6(2)]);
  // 队列清空后再添加
  await Promise.all([fn6(3), fn6(4)]);
  assert(order6.join(',') === '1,2,3,4', `顺序应为 1,2,3,4, 实际 ${order6.join(',')}`);

  // === Test 7: 多参数支持 ===
  console.log('Test 7: 多参数支持');
  const fn7 = sequential(async (a: number, b: number, c: string) => {
    await new Promise(r => setTimeout(r, 5));
    return `${a + b}${c}`;
  });
  const [m1, m2] = await Promise.all([fn7(1, 2, 'x'), fn7(3, 4, 'y')]);
  assert(m1 === '3x', `应返回 3x, 实际 ${m1}`);
  assert(m2 === '7y', `应返回 7y, 实际 ${m2}`);

  // === Test 8: this 上下文保持 ===
  console.log('Test 8: this 上下文保持');
  const obj = {
    value: 42,
    method: sequential(async function(this: { value: number }) {
      await new Promise(r => setTimeout(r, 5));
      return this.value;
    }),
  };
  const ctxResult = await obj.method();
  assert(ctxResult === 42, `应保持 this 上下文, 返回 42, 实际 ${ctxResult}`);

  // ── 结果 ───────────────────────────────────────────────────
  console.log(`\n=== 结果: ${passed} passed, ${failed} failed ===`);
  process.exit(failed > 0 ? 1 : 0);
}

runTests().catch(e => {
  console.error(e);
  process.exit(1);
});
