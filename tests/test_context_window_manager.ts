/**
 * 测试：context_window_manager - 上下文窗口管理器
 *
 * Cycle 79：token 预算计算、消息优先级、自动压缩触发、使用率统计
 */

import {
  ContextWindowManager,
  type ContextMessage,
} from '../src/services/context_window_manager.js';

let passed = 0;
let failed = 0;

function assert(condition: boolean, msg: string): void {
  if (condition) { passed++; } else { failed++; console.error(`  FAIL: ${msg}`); }
}

function assertEq<T>(actual: T, expected: T, msg: string): void {
  if (actual === expected) { passed++; } else { failed++; console.error(`  FAIL: ${msg} — got ${JSON.stringify(actual)}, expected ${JSON.stringify(expected)}`); }
}

// ── 基本创建 ──

console.log('基本创建');

{
  const mgr = new ContextWindowManager({ maxTokens: 200000 });
  assertEq(mgr.maxTokens, 200000, 'maxTokens');
  assertEq(mgr.usedTokens, 0, '初始 usedTokens=0');
  assertEq(mgr.availableTokens, 200000, '初始 available');
}

// ── 添加消息 ──

console.log('添加消息');

{
  const mgr = new ContextWindowManager({ maxTokens: 1000 });

  mgr.addMessage({ role: 'user', content: 'Hello world', tokens: 3 });
  mgr.addMessage({ role: 'assistant', content: 'Hi there', tokens: 2 });

  assertEq(mgr.messageCount, 2, '2 条消息');
  assertEq(mgr.usedTokens, 5, '使用 5 tokens');
  assertEq(mgr.availableTokens, 995, '剩余 995');
}

// ── 使用率 ──

console.log('使用率');

{
  const mgr = new ContextWindowManager({ maxTokens: 100 });
  mgr.addMessage({ role: 'user', content: 'test', tokens: 75 });

  const usage = mgr.getUsage();
  assertEq(usage.used, 75, '已用 75');
  assertEq(usage.total, 100, '总量 100');
  assertEq(usage.percentage, 75, '使用率 75%');
  assertEq(usage.remaining, 25, '剩余 25');
}

// ── 需要压缩判断 ──

console.log('需要压缩');

{
  const mgr = new ContextWindowManager({
    maxTokens: 100,
    compactThreshold: 0.8, // 80% 时触发
  });

  mgr.addMessage({ role: 'user', content: 'short', tokens: 50 });
  assertEq(mgr.needsCompaction(), false, '50% 不需要');

  mgr.addMessage({ role: 'assistant', content: 'long', tokens: 35 });
  assertEq(mgr.needsCompaction(), true, '85% 需要压缩');
}

// ── 清除消息 ──

console.log('清除消息');

{
  const mgr = new ContextWindowManager({ maxTokens: 1000 });
  mgr.addMessage({ role: 'user', content: 'a', tokens: 10 });
  mgr.addMessage({ role: 'assistant', content: 'b', tokens: 20 });

  mgr.clear();
  assertEq(mgr.messageCount, 0, '清除后 0 条');
  assertEq(mgr.usedTokens, 0, '清除后 0 tokens');
}

// ── getMessages ──

console.log('getMessages');

{
  const mgr = new ContextWindowManager({ maxTokens: 1000 });
  mgr.addMessage({ role: 'user', content: 'first', tokens: 2 });
  mgr.addMessage({ role: 'assistant', content: 'second', tokens: 3 });

  const msgs = mgr.getMessages();
  assertEq(msgs.length, 2, '2 条消息');
  assertEq(msgs[0].content, 'first', '第一条');
  assertEq(msgs[1].content, 'second', '第二条');
}

// ── removeOldest ──

console.log('removeOldest');

{
  const mgr = new ContextWindowManager({ maxTokens: 100 });
  mgr.addMessage({ role: 'user', content: 'a', tokens: 10 });
  mgr.addMessage({ role: 'assistant', content: 'b', tokens: 20 });
  mgr.addMessage({ role: 'user', content: 'c', tokens: 30 });

  const removed = mgr.removeOldest(2);
  assertEq(removed, 2, '移除 2 条');
  assertEq(mgr.messageCount, 1, '剩 1 条');
  assertEq(mgr.usedTokens, 30, '剩余 30 tokens');
  assertEq(mgr.getMessages()[0].content, 'c', '最新的保留');
}

// ── system prompt 预留 ──

console.log('system prompt 预留');

{
  const mgr = new ContextWindowManager({
    maxTokens: 1000,
    systemPromptTokens: 200,
  });

  assertEq(mgr.availableTokens, 800, '预留后可用 800');
  mgr.addMessage({ role: 'user', content: 'x', tokens: 750 });
  assertEq(mgr.availableTokens, 50, '剩余 50');
}

// ── 默认阈值 ──

console.log('默认阈值');

{
  const mgr = new ContextWindowManager({ maxTokens: 100 });
  // 默认阈值应该是 0.9 (90%)
  mgr.addMessage({ role: 'user', content: 'a', tokens: 85 });
  assertEq(mgr.needsCompaction(), false, '85% 默认不触发');
  mgr.addMessage({ role: 'user', content: 'b', tokens: 6 });
  assertEq(mgr.needsCompaction(), true, '91% 默认触发');
}

// ── 结果 ──

console.log(`\n结果: ${passed} passed, ${failed} failed`);
process.exit(failed > 0 ? 1 : 0);
