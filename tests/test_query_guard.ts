/**
 * 测试：QueryGuard 查询生命周期守卫
 *
 * 对应 Claude Code 的 QueryGuard.ts
 * 防止并发查询的同步状态机
 *
 * 运行方式：npx tsx tests/test_query_guard.ts
 */
import { QueryGuard } from '../src/services/query_guard.js';

let passed = 0;
let failed = 0;

function test(name: string, ok: boolean, detail?: string) {
  if (ok) { console.log(`  ok ${name}`); passed++; }
  else    { console.log(`  FAIL ${name}${detail ? ': ' + detail : ''}`); failed++; }
}

// ============================================================
// Test 1: 初始状态
// ============================================================
{
  const guard = new QueryGuard();
  test('初始不活跃', !guard.isActive);
  test('初始 generation 0', guard.generation === 0);
}

// ============================================================
// Test 2: reserve + tryStart
// ============================================================
{
  const guard = new QueryGuard();
  test('reserve 成功', guard.reserve());
  test('reserve 后活跃', guard.isActive);
  const gen = guard.tryStart();
  test('tryStart 返回 generation', gen !== null);
  test('running 后活跃', guard.isActive);
}

// ============================================================
// Test 3: reserve 防重入
// ============================================================
{
  const guard = new QueryGuard();
  guard.reserve();
  test('重复 reserve 失败', !guard.reserve());
}

// ============================================================
// Test 4: tryStart 防并发
// ============================================================
{
  const guard = new QueryGuard();
  const gen = guard.tryStart();
  test('直接 tryStart 成功', gen !== null);
  test('running 中 tryStart 失败', guard.tryStart() === null);
}

// ============================================================
// Test 5: end 正常结束
// ============================================================
{
  const guard = new QueryGuard();
  const gen = guard.tryStart()!;
  test('end 当前 generation', guard.end(gen));
  test('end 后不活跃', !guard.isActive);
}

// ============================================================
// Test 6: end 过期 generation
// ============================================================
{
  const guard = new QueryGuard();
  const gen1 = guard.tryStart()!;
  guard.forceEnd();
  guard.tryStart(); // gen2
  test('end 旧 generation 失败', !guard.end(gen1));
}

// ============================================================
// Test 7: forceEnd
// ============================================================
{
  const guard = new QueryGuard();
  guard.tryStart();
  guard.forceEnd();
  test('forceEnd 后不活跃', !guard.isActive);
}

// ============================================================
// Test 8: forceEnd 增加 generation
// ============================================================
{
  const guard = new QueryGuard();
  const gen1 = guard.tryStart()!;
  guard.forceEnd();
  test('forceEnd 增加 generation', guard.generation > gen1);
}

// ============================================================
// Test 9: forceEnd idle 是空操作
// ============================================================
{
  const guard = new QueryGuard();
  const genBefore = guard.generation;
  guard.forceEnd();
  test('idle forceEnd 无效果', guard.generation === genBefore);
  test('idle forceEnd 仍不活跃', !guard.isActive);
}

// ============================================================
// Test 10: cancelReservation
// ============================================================
{
  const guard = new QueryGuard();
  guard.reserve();
  guard.cancelReservation();
  test('cancelReservation 后不活跃', !guard.isActive);
}

// ============================================================
// Test 11: cancelReservation 非 dispatching 无效
// ============================================================
{
  const guard = new QueryGuard();
  guard.tryStart();
  guard.cancelReservation(); // running 状态，不应变化
  test('running 时 cancelReservation 无效', guard.isActive);
}

// ============================================================
// Test 12: 完整生命周期
// ============================================================
{
  const guard = new QueryGuard();
  test('lc: idle', !guard.isActive);
  guard.reserve();
  test('lc: dispatching', guard.isActive);
  const gen = guard.tryStart()!;
  test('lc: running', guard.isActive);
  guard.end(gen);
  test('lc: back to idle', !guard.isActive);
}

// ============================================================
// Test 13: subscribe 通知
// ============================================================
{
  const guard = new QueryGuard();
  let notified = 0;
  const unsub = guard.subscribe(() => notified++);
  guard.tryStart();
  test('tryStart 通知', notified === 1);
  guard.forceEnd();
  test('forceEnd 通知', notified === 2);
  unsub();
  guard.tryStart();
  test('取消订阅后不通知', notified === 2);
}

// ============================================================
// Test 14: getSnapshot
// ============================================================
{
  const guard = new QueryGuard();
  test('snapshot idle false', guard.getSnapshot() === false);
  guard.tryStart();
  test('snapshot running true', guard.getSnapshot() === true);
}

// ============================================================
// Test 15: 连续查询
// ============================================================
{
  const guard = new QueryGuard();
  const gen1 = guard.tryStart()!;
  guard.end(gen1);
  const gen2 = guard.tryStart()!;
  test('连续查询 generation 递增', gen2 > gen1);
  guard.end(gen2);
  test('连续查询后 idle', !guard.isActive);
}

// ============================================================
// Test 16: direct tryStart (跳过 reserve)
// ============================================================
{
  const guard = new QueryGuard();
  const gen = guard.tryStart();
  test('直接 tryStart 成功', gen !== null);
  test('直接 tryStart 后活跃', guard.isActive);
}

// ============================================================
// Test 17: end 非 running 状态失败
// ============================================================
{
  const guard = new QueryGuard();
  test('idle end 失败', !guard.end(0));
  guard.reserve();
  test('dispatching end 失败', !guard.end(0));
}

// ============================================================
// 汇总
// ============================================================
console.log(`\nQueryGuard tests: ${passed} passed, ${failed} failed`);
if (failed > 0) process.exit(1);
