/**
 * 测试：message_truncator - 消息截断器
 *
 * Cycle 76：按 token 估算截断、保留头尾、截断标记、多消息截断
 */

import {
  MessageTruncator,
  type TruncateOptions,
} from '../src/services/message_truncator.js';

let passed = 0;
let failed = 0;

function assert(condition: boolean, msg: string): void {
  if (condition) { passed++; } else { failed++; console.error(`  FAIL: ${msg}`); }
}

function assertEq<T>(actual: T, expected: T, msg: string): void {
  if (actual === expected) { passed++; } else { failed++; console.error(`  FAIL: ${msg} — got ${JSON.stringify(actual)}, expected ${JSON.stringify(expected)}`); }
}

// ── 短消息不截断 ──

console.log('短消息不截断');

{
  const result = MessageTruncator.truncate('Hello, world!', { maxChars: 100 });
  assertEq(result.text, 'Hello, world!', '不截断');
  assertEq(result.truncated, false, '标记未截断');
  assertEq(result.originalLength, 13, '原始长度');
}

// ── 超长消息截断 ──

console.log('超长消息截断');

{
  const long = 'x'.repeat(200);
  const result = MessageTruncator.truncate(long, { maxChars: 50 });
  assert(result.text.length < 200, '截断后更短');
  assertEq(result.truncated, true, '标记已截断');
  assertEq(result.originalLength, 200, '原始长度 200');
  assert(result.text.includes('[truncated'), '包含截断标记');
}

// ── 保留头尾 ──

console.log('保留头尾');

{
  // 创建包含明显头部和尾部的内容
  const text = 'HEAD_START' + 'x'.repeat(200) + 'TAIL_END';
  const result = MessageTruncator.truncate(text, { maxChars: 60 });

  assert(result.text.startsWith('HEAD_START'), '保留头部');
  assert(result.text.endsWith('TAIL_END'), '保留尾部');
  assert(result.truncated, '已截断');
}

// ── 自定义截断标记 ──

console.log('自定义截断标记');

{
  const long = 'a'.repeat(100);
  const result = MessageTruncator.truncate(long, {
    maxChars: 30,
    truncationMarker: '...(omitted)...',
  });

  assert(result.text.includes('...(omitted)...'), '包含自定义标记');
}

// ── truncateMessages 批量截断 ──

console.log('批量截断');

{
  const messages = [
    { role: 'user', content: 'short' },
    { role: 'assistant', content: 'x'.repeat(500) },
    { role: 'user', content: 'also short' },
  ];

  const results = MessageTruncator.truncateMessages(
    messages.map(m => m.content),
    { maxChars: 100 }
  );

  assertEq(results.length, 3, '3 个结果');
  assertEq(results[0].truncated, false, '短消息不截断');
  assertEq(results[1].truncated, true, '长消息截断');
  assertEq(results[2].truncated, false, '短消息不截断');
}

// ── 空字符串 ──

console.log('空字符串');

{
  const result = MessageTruncator.truncate('', { maxChars: 10 });
  assertEq(result.text, '', '空字符串不变');
  assertEq(result.truncated, false, '空不截断');
}

// ── estimateTokens ──

console.log('estimateTokens');

{
  const tokens = MessageTruncator.estimateTokens('Hello, world! This is a test.');
  assert(tokens > 0, 'token 估算 > 0');
  assert(tokens < 100, 'token 估算合理');
}

// ── maxTokens 模式 ──

console.log('maxTokens 模式');

{
  const long = 'word '.repeat(200); // ~200 words ~200 tokens
  const result = MessageTruncator.truncate(long, { maxTokens: 50 });
  assert(result.truncated, '按 token 截断');
  assert(result.text.length < long.length, '截断后更短');
}

// ── 结果 ──

console.log(`\n结果: ${passed} passed, ${failed} failed`);
process.exit(failed > 0 ? 1 : 0);
