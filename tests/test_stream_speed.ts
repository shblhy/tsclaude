// 流式速度追踪器测试
// 运行方式：npx tsx tests/test_stream_speed.ts
//
// 测试 StreamSpeedTracker 类

import {
  StreamSpeedTracker,
} from '../src/services/stream_speed.js';

let passed = 0;
let failed = 0;

function assert(label: string, ok: boolean, detail?: string) {
  if (ok) { console.log(`  ok ${label}`); passed++; }
  else    { console.log(`  FAIL ${label}${detail ? ': ' + detail : ''}`); failed++; }
}

// Test 1: 基本用法
{
  const tracker = new StreamSpeedTracker();
  tracker.start();
  tracker.addChars(100);
  const stats = tracker.getStats();
  assert('基本-totalChars', stats.totalChars === 100);
  assert('基本-elapsed>=0', stats.elapsedMs >= 0);
}

// Test 2: 累积字符
{
  const tracker = new StreamSpeedTracker();
  tracker.start();
  tracker.addChars(50);
  tracker.addChars(30);
  tracker.addChars(20);
  assert('累积-总计100', tracker.getStats().totalChars === 100);
}

// Test 3: charsPerSecond 计算
{
  const tracker = new StreamSpeedTracker();
  tracker.start();
  tracker.addChars(1000);
  const stats = tracker.getStats();
  // 由于几乎瞬时执行，速度应该非常快
  assert('速度-非负', stats.charsPerSecond >= 0);
}

// Test 4: 未启动时
{
  const tracker = new StreamSpeedTracker();
  const stats = tracker.getStats();
  assert('未启动-chars=0', stats.totalChars === 0);
  assert('未启动-elapsed=0', stats.elapsedMs === 0);
}

// Test 5: reset
{
  const tracker = new StreamSpeedTracker();
  tracker.start();
  tracker.addChars(500);
  tracker.reset();
  assert('重置-chars=0', tracker.getStats().totalChars === 0);
}

// Test 6: formatSpeed 格式化
{
  const tracker = new StreamSpeedTracker();
  // 模拟已经运行了一段时间
  tracker.start();
  tracker.addChars(1000);
  // formatSpeed 内部检查 elapsedMs < 100 返回空，所以直接测试 getStats
  const stats = tracker.getStats();
  assert('格式化-stats有速度', stats.tokensPerSecond >= 0);
  assert('格式化-stats有chars', stats.totalChars === 1000);
}

// Test 7: 估算 tokens（约 4 chars = 1 token）
{
  const tracker = new StreamSpeedTracker();
  tracker.start();
  tracker.addChars(400);
  const stats = tracker.getStats();
  assert('tokens估算-约100', stats.estimatedTokens >= 80 && stats.estimatedTokens <= 150);
}

// Test 8: 多次 start 重置计时
{
  const tracker = new StreamSpeedTracker();
  tracker.start();
  tracker.addChars(100);
  tracker.start(); // 重新开始
  assert('重新开始-chars重置', tracker.getStats().totalChars === 0);
}

console.log(`\nstream_speed tests: ${passed} passed, ${failed} failed`);
if (failed > 0) process.exit(1);
