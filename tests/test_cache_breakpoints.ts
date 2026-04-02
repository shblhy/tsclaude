// 对话消息缓存断点测试
// 运行方式：npx tsx tests/test_cache_breakpoints.ts
//
// 测试 addCacheBreakpoints 函数：在对话消息中添加 cache_control 断点

import type { MessageParam } from '@anthropic-ai/sdk/resources.js';
import { addCacheBreakpoints } from '../src/services/cache_breakpoints.js';

let passed = 0;
let failed = 0;

function assert(label: string, ok: boolean, detail?: string) {
  if (ok) { console.log(`  ok ${label}`); passed++; }
  else    { console.log(`  FAIL ${label}${detail ? ': ' + detail : ''}`); failed++; }
}

// Test 1: 空消息不报错
{
  const messages: MessageParam[] = [];
  const result = addCacheBreakpoints(messages);
  assert('空消息-不报错', result.length === 0);
}

// Test 2: 少于 4 条消息时不添加断点（没必要缓存太少的内容）
{
  const messages: MessageParam[] = [
    { role: 'user', content: 'hello' },
    { role: 'assistant', content: 'hi' },
  ];
  const result = addCacheBreakpoints(messages);
  // 应该返回原样（或深拷贝），不修改
  assert('少量消息-无断点', !JSON.stringify(result).includes('cache_control'));
}

// Test 3: 4+ 条消息时，给倒数第 2 和第 4 条用户消息添加断点
{
  const messages: MessageParam[] = [
    { role: 'user', content: 'first question' },
    { role: 'assistant', content: 'first answer' },
    { role: 'user', content: 'second question' },
    { role: 'assistant', content: 'second answer' },
    { role: 'user', content: 'third question' },
    { role: 'assistant', content: 'third answer' },
  ];
  const result = addCacheBreakpoints(messages);
  assert('6条消息-长度不变', result.length === 6);

  // 应该有 cache_control 标记
  const serialized = JSON.stringify(result);
  assert('6条消息-包含cache_control', serialized.includes('cache_control'));
}

// Test 4: 不修改原始消息数组
{
  const messages: MessageParam[] = [
    { role: 'user', content: 'q1' },
    { role: 'assistant', content: 'a1' },
    { role: 'user', content: 'q2' },
    { role: 'assistant', content: 'a2' },
    { role: 'user', content: 'q3' },
    { role: 'assistant', content: 'a3' },
  ];
  const originalStr = JSON.stringify(messages);
  addCacheBreakpoints(messages);
  assert('不修改原始数组', JSON.stringify(messages) === originalStr);
}

// Test 5: 字符串 content 被转为带 cache_control 的 block 格式
{
  const messages: MessageParam[] = [
    { role: 'user', content: 'q1' },
    { role: 'assistant', content: 'a1' },
    { role: 'user', content: 'q2' },
    { role: 'assistant', content: 'a2' },
  ];
  const result = addCacheBreakpoints(messages);
  // 被加断点的消息，content 应变为数组格式（含 cache_control）
  const breakpointMsg = result.find((m: any) =>
    JSON.stringify(m).includes('cache_control')
  );
  assert('breakpoint消息存在', breakpointMsg !== undefined);
  if (breakpointMsg) {
    assert('content已转为数组', Array.isArray(breakpointMsg.content));
  }
}

// Test 6: 已经是数组 content 的消息也能正确处理
{
  const messages: MessageParam[] = [
    { role: 'user', content: [{ type: 'text', text: 'q1' }] },
    { role: 'assistant', content: 'a1' },
    { role: 'user', content: [{ type: 'text', text: 'q2' }] },
    { role: 'assistant', content: 'a2' },
  ];
  const result = addCacheBreakpoints(messages);
  const serialized = JSON.stringify(result);
  assert('数组content-包含cache_control', serialized.includes('cache_control'));
}

// Test 7: 最后一条消息（即将发送的）不应该加断点
{
  const messages: MessageParam[] = [
    { role: 'user', content: 'q1' },
    { role: 'assistant', content: 'a1' },
    { role: 'user', content: 'q2' },
    { role: 'assistant', content: 'a2' },
    { role: 'user', content: 'latest question' },
  ];
  const result = addCacheBreakpoints(messages);
  const last = result[result.length - 1];
  const lastStr = JSON.stringify(last);
  assert('最后一条无断点', !lastStr.includes('cache_control'));
}

console.log(`\ncache_breakpoints tests: ${passed} passed, ${failed} failed`);
if (failed > 0) process.exit(1);
