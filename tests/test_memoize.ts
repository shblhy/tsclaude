/**
 * 测试 Memoize 工具集
 *
 * 对应 Claude Code 的 src/utils/memoize.ts
 * LRU 缓存 + TTL 记忆化 + 异步 TTL 记忆化
 *
 * 运行方式：npx tsx tests/test_memoize.ts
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
  const {
    LRUCache,
    memoizeWithTTL,
    memoizeWithTTLAsync,
    memoizeWithLRU,
  } = await import('../src/infra/memoize.js');

  // === LRUCache 测试 ===

  // Test 1: 基本 get/set
  console.log('Test 1: LRUCache 基本 get/set');
  const cache1 = new LRUCache<string, number>(3);
  cache1.set('a', 1);
  cache1.set('b', 2);
  cache1.set('c', 3);
  assert(cache1.get('a') === 1, `a=1, 实际: ${cache1.get('a')}`);
  assert(cache1.get('b') === 2, `b=2, 实际: ${cache1.get('b')}`);
  assert(cache1.get('c') === 3, `c=3, 实际: ${cache1.get('c')}`);
  assert(cache1.size === 3, `size=3, 实际: ${cache1.size}`);

  // Test 2: LRU 驱逐策略
  console.log('Test 2: LRUCache 驱逐最久未使用');
  cache1.set('d', 4); // 应该驱逐 'a'（最久未使用）
  assert(cache1.get('a') === undefined, 'a 应已被驱逐');
  assert(cache1.get('d') === 4, `d=4, 实际: ${cache1.get('d')}`);
  assert(cache1.size === 3, `size=3, 实际: ${cache1.size}`);

  // Test 3: get 更新访问顺序
  console.log('Test 3: LRUCache get 更新访问顺序');
  const cache3 = new LRUCache<string, number>(3);
  cache3.set('a', 1);
  cache3.set('b', 2);
  cache3.set('c', 3);
  cache3.get('a'); // 访问 a，使其变为最近使用
  cache3.set('d', 4); // 应该驱逐 'b'（而非 'a'）
  assert(cache3.get('a') === 1, 'a 不应被驱逐');
  assert(cache3.get('b') === undefined, 'b 应已被驱逐');

  // Test 4: has/delete/clear
  console.log('Test 4: LRUCache has/delete/clear');
  const cache4 = new LRUCache<string, number>(5);
  cache4.set('x', 10);
  cache4.set('y', 20);
  assert(cache4.has('x') === true, 'has x');
  assert(cache4.has('z') === false, 'has z = false');
  cache4.delete('x');
  assert(cache4.has('x') === false, 'x 已删除');
  assert(cache4.size === 1, `删除后 size=1, 实际: ${cache4.size}`);
  cache4.clear();
  assert(cache4.size === 0, `清空后 size=0, 实际: ${cache4.size}`);

  // Test 5: peek 不更新访问顺序
  console.log('Test 5: LRUCache peek 不更新顺序');
  const cache5 = new LRUCache<string, number>(2);
  cache5.set('a', 1);
  cache5.set('b', 2);
  cache5.peek('a'); // peek 不应更新 a 的访问顺序
  cache5.set('c', 3); // 应该驱逐 'a'（peek 不算访问）
  assert(cache5.get('a') === undefined, 'peek 后 a 仍应被驱逐');
  assert(cache5.get('b') === 2, 'b 仍在');
  assert(cache5.get('c') === 3, 'c 已添加');

  // === memoizeWithTTL 测试 ===

  // Test 6: 基本缓存
  console.log('Test 6: memoizeWithTTL 基本缓存');
  let callCount6 = 0;
  const fn6 = memoizeWithTTL((x: number) => {
    callCount6++;
    return x * 2;
  }, 10000);
  assert(fn6(5) === 10, '首次调用');
  assert(fn6(5) === 10, '缓存命中');
  assert(callCount6 === 1, `应只调用 1 次, 实际: ${callCount6}`);
  assert(fn6(3) === 6, '不同参数');
  assert(callCount6 === 2, `不同参数应调用 2 次, 实际: ${callCount6}`);

  // Test 7: cache.clear
  console.log('Test 7: memoizeWithTTL cache.clear');
  let callCount7 = 0;
  const fn7 = memoizeWithTTL((x: number) => {
    callCount7++;
    return x + 1;
  }, 10000);
  fn7(1);
  assert(callCount7 === 1, '首次调用');
  fn7.cache.clear();
  fn7(1);
  assert(callCount7 === 2, `清空后应重新计算, 实际: ${callCount7}`);

  // Test 8: TTL 过期后刷新
  console.log('Test 8: memoizeWithTTL TTL 过期');
  let callCount8 = 0;
  const fn8 = memoizeWithTTL((x: number) => {
    callCount8++;
    return x * 10;
  }, 50); // 50ms TTL
  fn8(1);
  assert(callCount8 === 1, '首次调用');
  // 等待 TTL 过期
  await new Promise(r => setTimeout(r, 80));
  const result8 = fn8(1); // 应返回旧值（stale-while-revalidate）
  assert(result8 === 10, `过期后仍返回旧值: ${result8}`);
  // 等待后台刷新完成
  await new Promise(r => setTimeout(r, 20));
  assert(callCount8 === 2, `后台应刷新, 实际: ${callCount8}`);

  // === memoizeWithTTLAsync 测试 ===

  // Test 9: 异步基本缓存
  console.log('Test 9: memoizeWithTTLAsync 基本缓存');
  let callCount9 = 0;
  const fn9 = memoizeWithTTLAsync(async (x: number) => {
    callCount9++;
    return x * 3;
  }, 10000);
  assert(await fn9(4) === 12, '异步首次调用');
  assert(await fn9(4) === 12, '异步缓存命中');
  assert(callCount9 === 1, `应只调用 1 次, 实际: ${callCount9}`);

  // Test 10: 异步并发去重（in-flight dedup）
  console.log('Test 10: memoizeWithTTLAsync 并发去重');
  let callCount10 = 0;
  const fn10 = memoizeWithTTLAsync(async (x: number) => {
    callCount10++;
    await new Promise(r => setTimeout(r, 50));
    return x + 100;
  }, 10000);
  // 同时发起 3 个相同请求
  const [r10a, r10b, r10c] = await Promise.all([fn10(1), fn10(1), fn10(1)]);
  assert(r10a === 101 && r10b === 101 && r10c === 101, '所有结果相同');
  assert(callCount10 === 1, `并发应只调用 1 次, 实际: ${callCount10}`);

  // Test 11: 异步 cache.clear
  console.log('Test 11: memoizeWithTTLAsync cache.clear');
  let callCount11 = 0;
  const fn11 = memoizeWithTTLAsync(async (x: number) => {
    callCount11++;
    return x;
  }, 10000);
  await fn11(42);
  assert(callCount11 === 1, '首次');
  fn11.cache.clear();
  await fn11(42);
  assert(callCount11 === 2, `清空后重新计算, 实际: ${callCount11}`);

  // Test 12: 异步 TTL 过期后刷新
  console.log('Test 12: memoizeWithTTLAsync TTL 过期');
  let callCount12 = 0;
  const fn12 = memoizeWithTTLAsync(async (x: number) => {
    callCount12++;
    return x * 5;
  }, 50);
  await fn12(2);
  assert(callCount12 === 1, '首次');
  await new Promise(r => setTimeout(r, 80));
  const result12 = await fn12(2); // 返回旧值 + 后台刷新
  assert(result12 === 10, `返回旧值: ${result12}`);
  await new Promise(r => setTimeout(r, 50));
  assert(callCount12 === 2, `后台刷新, 实际: ${callCount12}`);

  // === memoizeWithLRU 测试 ===

  // Test 13: 基本 LRU 记忆化
  console.log('Test 13: memoizeWithLRU 基本');
  let callCount13 = 0;
  const fn13 = memoizeWithLRU(
    (a: string, b: string) => {
      callCount13++;
      return a + '-' + b;
    },
    (a, b) => `${a}:${b}`,
    3,
  );
  assert(fn13('x', 'y') === 'x-y', '首次');
  assert(fn13('x', 'y') === 'x-y', '缓存命中');
  assert(callCount13 === 1, `应只调用 1 次, 实际: ${callCount13}`);

  // Test 14: LRU 记忆化驱逐
  console.log('Test 14: memoizeWithLRU 驱逐');
  let callCount14 = 0;
  const fn14 = memoizeWithLRU(
    (x: number) => {
      callCount14++;
      return x * 2;
    },
    (x) => String(x),
    2,
  );
  fn14(1); fn14(2); // 填满缓存
  assert(callCount14 === 2, '两次计算');
  fn14(3); // 驱逐 key=1
  assert(callCount14 === 3, '新 key');
  fn14(1); // 需要重新计算
  assert(callCount14 === 4, `key=1 重新计算, 实际: ${callCount14}`);
  fn14(2); // 可能已驱逐
  // 具体驱逐哪个取决于实现，但至少应该能正常工作

  // Test 15: memoizeWithLRU cache 管理
  console.log('Test 15: memoizeWithLRU cache 管理');
  const fn15 = memoizeWithLRU(
    (x: number) => x * x,
    (x) => String(x),
    10,
  );
  fn15(1); fn15(2); fn15(3);
  assert(fn15.cache.size() === 3, `size=3, 实际: ${fn15.cache.size()}`);
  assert(fn15.cache.has('1') === true, 'has "1"');
  assert(fn15.cache.get('2') === 4, 'get "2" = 4');
  fn15.cache.delete('1');
  assert(fn15.cache.has('1') === false, '"1" 已删除');
  fn15.cache.clear();
  assert(fn15.cache.size() === 0, '清空后 size=0');

  // ── 结果 ───────────────────────────────────────────────────
  console.log(`\n=== 结果: ${passed} passed, ${failed} failed ===`);
  process.exit(failed > 0 ? 1 : 0);
}

runTests().catch(e => {
  console.error(e);
  process.exit(1);
});
