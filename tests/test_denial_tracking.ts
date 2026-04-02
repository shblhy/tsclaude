/**
 * 测试：denial_tracking - 权限拒绝追踪
 *
 * Cycle 65：初始状态、连续拒绝、成功重置、降级判断、不可变性
 */

import {
  createDenialTrackingState,
  recordDenial,
  recordSuccess,
  shouldFallbackToPrompting,
  DENIAL_LIMITS,
} from '../src/services/denial_tracking.js';

let passed = 0;
let failed = 0;

function assert(condition: boolean, msg: string): void {
  if (condition) { passed++; } else { failed++; console.error(`  FAIL: ${msg}`); }
}

function assertEq<T>(actual: T, expected: T, msg: string): void {
  if (actual === expected) { passed++; } else { failed++; console.error(`  FAIL: ${msg} — got ${JSON.stringify(actual)}, expected ${JSON.stringify(expected)}`); }
}

// ── 初始状态 ──

console.log('初始状态');

{
  const state = createDenialTrackingState();
  assertEq(state.consecutiveDenials, 0, '初始连续拒绝 0');
  assertEq(state.totalDenials, 0, '初始总拒绝 0');
  assertEq(shouldFallbackToPrompting(state), false, '初始不降级');
}

// ── 记录拒绝 ──

console.log('记录拒绝');

{
  let state = createDenialTrackingState();
  state = recordDenial(state);
  assertEq(state.consecutiveDenials, 1, '1 次连续拒绝');
  assertEq(state.totalDenials, 1, '总拒绝 1');

  state = recordDenial(state);
  assertEq(state.consecutiveDenials, 2, '2 次连续拒绝');
  assertEq(state.totalDenials, 2, '总拒绝 2');
}

// ── 成功重置连续计数 ──

console.log('成功重置');

{
  let state = createDenialTrackingState();
  state = recordDenial(state);
  state = recordDenial(state);
  assertEq(state.consecutiveDenials, 2, '拒绝后连续 2');

  state = recordSuccess(state);
  assertEq(state.consecutiveDenials, 0, '成功后连续重置为 0');
  assertEq(state.totalDenials, 2, '总拒绝保持不变');
}

// ── 成功时已是 0 返回原对象 ──

console.log('成功时无变化');

{
  const state = createDenialTrackingState();
  const next = recordSuccess(state);
  assert(state === next, '连续已为 0 时返回同一对象');
}

// ── 连续拒绝达到阈值降级 ──

console.log('连续拒绝降级');

{
  let state = createDenialTrackingState();
  for (let i = 0; i < DENIAL_LIMITS.maxConsecutive - 1; i++) {
    state = recordDenial(state);
  }
  assertEq(shouldFallbackToPrompting(state), false, '未达阈值不降级');

  state = recordDenial(state);
  assertEq(shouldFallbackToPrompting(state), true, '达到连续阈值降级');
}

// ── 总拒绝达到阈值降级 ──

console.log('总拒绝降级');

{
  let state = createDenialTrackingState();
  for (let i = 0; i < DENIAL_LIMITS.maxTotal; i++) {
    state = recordDenial(state);
    // 中间穿插成功，重置连续计数
    if (i % 2 === 0) {
      state = recordSuccess(state);
    }
  }
  assertEq(shouldFallbackToPrompting(state), true, '总拒绝达阈值降级');
}

// ── 不可变性 ──

console.log('不可变性');

{
  const original = createDenialTrackingState();
  const denied = recordDenial(original);

  assertEq(original.consecutiveDenials, 0, '原始对象未修改');
  assertEq(denied.consecutiveDenials, 1, '新对象已更新');
  assert(original !== denied, '返回不同对象');
}

// ── 限制常量 ──

console.log('限制常量');

{
  assertEq(DENIAL_LIMITS.maxConsecutive, 3, '最大连续 3');
  assertEq(DENIAL_LIMITS.maxTotal, 20, '最大总量 20');
}

// ── 混合场景 ──

console.log('混合场景');

{
  let state = createDenialTrackingState();
  state = recordDenial(state);   // c=1, t=1
  state = recordDenial(state);   // c=2, t=2
  state = recordSuccess(state);  // c=0, t=2
  state = recordDenial(state);   // c=1, t=3
  assertEq(state.consecutiveDenials, 1, '重置后重新计数');
  assertEq(state.totalDenials, 3, '总拒绝累计');
  assertEq(shouldFallbackToPrompting(state), false, '未达任一阈值');
}

// ── 结果 ──

console.log(`\n结果: ${passed} passed, ${failed} failed`);
process.exit(failed > 0 ? 1 : 0);
