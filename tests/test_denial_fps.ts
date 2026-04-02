/**
 * 测试 DenialTracking 拒绝追踪 + FpsTracker 帧率追踪
 *
 * 对应 Claude Code 的：
 * - src/utils/permissions/denialTracking.ts
 * - src/utils/fpsTracker.ts
 *
 * 运行方式：npx tsx tests/test_denial_fps.ts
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
    createDenialTrackingState,
    recordDenial,
    recordSuccess,
    shouldFallbackToPrompting,
    DENIAL_LIMITS,
  } = await import('../src/services/denial_tracking.js');

  const { FpsTracker } = await import('../src/infra/fps_tracker.js');

  // === DenialTracking 测试 ===

  // Test 1: 初始状态
  console.log('Test 1: 初始状态');
  {
    const state = createDenialTrackingState();
    assert(state.consecutiveDenials === 0, '连续拒绝为0');
    assert(state.totalDenials === 0, '总拒绝为0');
    assert(!shouldFallbackToPrompting(state), '不应降级');
  }

  // Test 2: 记录拒绝
  console.log('Test 2: 记录拒绝');
  {
    let state = createDenialTrackingState();
    state = recordDenial(state);
    assert(state.consecutiveDenials === 1, '连续+1');
    assert(state.totalDenials === 1, '总计+1');
    state = recordDenial(state);
    assert(state.consecutiveDenials === 2, '连续+2');
    assert(state.totalDenials === 2, '总计+2');
  }

  // Test 3: 记录成功重置连续计数
  console.log('Test 3: 记录成功');
  {
    let state = createDenialTrackingState();
    state = recordDenial(state);
    state = recordDenial(state);
    state = recordSuccess(state);
    assert(state.consecutiveDenials === 0, '连续重置为0');
    assert(state.totalDenials === 2, '总计不变');
  }

  // Test 4: 连续成功不变
  console.log('Test 4: 连续成功幂等');
  {
    let state = createDenialTrackingState();
    const before = state;
    state = recordSuccess(state);
    assert(state === before, '无变化时返回同一对象');
  }

  // Test 5: 连续拒绝达到阈值
  console.log('Test 5: 连续拒绝阈值');
  {
    let state = createDenialTrackingState();
    for (let i = 0; i < DENIAL_LIMITS.maxConsecutive - 1; i++) {
      state = recordDenial(state);
    }
    assert(!shouldFallbackToPrompting(state), '未达阈值');
    state = recordDenial(state);
    assert(shouldFallbackToPrompting(state), '达到阈值');
  }

  // Test 6: 总拒绝达到阈值
  console.log('Test 6: 总拒绝阈值');
  {
    let state = createDenialTrackingState();
    for (let i = 0; i < DENIAL_LIMITS.maxTotal; i++) {
      state = recordDenial(state);
      state = recordSuccess(state); // 每次重置连续
    }
    // 连续为0但总计达标
    assert(state.consecutiveDenials === 0, '连续为0');
    assert(state.totalDenials === DENIAL_LIMITS.maxTotal, '总计达标');
    assert(shouldFallbackToPrompting(state), '总计达标也降级');
  }

  // Test 7: 不可变性
  console.log('Test 7: 不可变性');
  {
    const state = createDenialTrackingState();
    const newState = recordDenial(state);
    assert(state.consecutiveDenials === 0, '原状态不变');
    assert(newState.consecutiveDenials === 1, '新状态正确');
  }

  // Test 8: 阈值常量
  console.log('Test 8: 阈值常量');
  assert(DENIAL_LIMITS.maxConsecutive === 3, 'maxConsecutive=3');
  assert(DENIAL_LIMITS.maxTotal === 20, 'maxTotal=20');

  // === FpsTracker 测试 ===

  // Test 9: 空跟踪器
  console.log('Test 9: FpsTracker 空');
  {
    const tracker = new FpsTracker();
    assert(tracker.getMetrics() === undefined, '无数据返回 undefined');
  }

  // Test 10: 单帧
  console.log('Test 10: FpsTracker 单帧');
  {
    const tracker = new FpsTracker();
    tracker.record(16);
    // 单帧 totalTime=0，应返回 undefined
    assert(tracker.getMetrics() === undefined, '单帧 totalTime=0');
  }

  // Test 11: 多帧计算
  console.log('Test 11: FpsTracker 多帧');
  {
    const tracker = new FpsTracker();
    // 模拟快速连续记录
    tracker.record(10);
    // 等待一小段时间确保 lastRenderTime > firstRenderTime
    await new Promise(r => setTimeout(r, 50));
    tracker.record(10);
    await new Promise(r => setTimeout(r, 50));
    tracker.record(10);
    const metrics = tracker.getMetrics();
    assert(metrics !== undefined, '有 metrics');
    assert(metrics!.averageFps > 0, 'averageFps > 0');
    assert(metrics!.low1PctFps > 0, 'low1PctFps > 0');
  }

  // Test 12: low1PctFps 使用最慢帧
  console.log('Test 12: FpsTracker low1Pct');
  {
    const tracker = new FpsTracker();
    // 记录 100 帧，99 帧快 (10ms)，1 帧慢 (100ms)
    tracker.record(100); // 慢帧
    await new Promise(r => setTimeout(r, 10));
    for (let i = 0; i < 99; i++) {
      tracker.record(10); // 快帧
    }
    const metrics = tracker.getMetrics();
    assert(metrics !== undefined, '有 metrics');
    // low1PctFps 基于 top 1% 最慢帧 = 100ms → 10 fps
    assert(metrics!.low1PctFps === 10, `low1PctFps=${metrics!.low1PctFps} (expected 10)`);
  }

  // Test 13: 精度（保留两位小数）
  console.log('Test 13: FpsTracker 精度');
  {
    const tracker = new FpsTracker();
    tracker.record(16.666);
    await new Promise(r => setTimeout(r, 100));
    tracker.record(16.666);
    const metrics = tracker.getMetrics();
    assert(metrics !== undefined, '有 metrics');
    // 检查是两位小数
    const avgStr = metrics!.averageFps.toString();
    const parts = avgStr.split('.');
    assert(!parts[1] || parts[1].length <= 2, '平均FPS最多两位小数');
  }

  // ── 结果 ───────────────────────────────────────────────────
  console.log(`\n=== 结果: ${passed} passed, ${failed} failed ===`);
  process.exit(failed > 0 ? 1 : 0);
}

runTests().catch(e => {
  console.error(e);
  process.exit(1);
});
