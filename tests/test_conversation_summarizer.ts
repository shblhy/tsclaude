/**
 * 测试：ConversationSummarizer - 对话摘要生成
 *
 * Cycle 23：从对话历史中提取工具调用、文件操作、用户请求等结构化摘要
 */

import { ConversationSummarizer, type ConversationDigest } from '../src/services/conversation_summarizer.js';
import type { MessageParam } from '@anthropic-ai/sdk/resources.js';

let passed = 0;
let failed = 0;

function assert(condition: boolean, msg: string): void {
  if (condition) { passed++; } else { failed++; console.error(`  FAIL: ${msg}`); }
}

function assertEq<T>(actual: T, expected: T, msg: string): void {
  if (actual === expected) { passed++; } else { failed++; console.error(`  FAIL: ${msg} — got ${JSON.stringify(actual)}, expected ${JSON.stringify(expected)}`); }
}

// ── 空对话 ──

console.log('空对话');

{
  const digest = ConversationSummarizer.digest([]);
  assertEq(digest.userRequestCount, 0, '0 个用户请求');
  assertEq(digest.toolCalls.length, 0, '0 个工具调用');
  assertEq(digest.filesModified.length, 0, '0 个修改文件');
  assertEq(digest.totalTurns, 0, '0 轮对话');
}

// ── 简单文本对话 ──

console.log('简单文本对话');

{
  const messages: MessageParam[] = [
    { role: 'user', content: '帮我看下 src/main.ts 的代码' },
    { role: 'assistant', content: '这是一个 TypeScript 入口文件...' },
    { role: 'user', content: '把函数名改为 startApp' },
    { role: 'assistant', content: '已修改完成' },
  ];
  const digest = ConversationSummarizer.digest(messages);
  assertEq(digest.userRequestCount, 2, '2 个用户请求');
  assertEq(digest.totalTurns, 4, '4 轮对话');
  assert(digest.userRequests.length === 2, '提取了 2 条用户请求');
  assert(digest.userRequests[0].includes('main.ts'), '第一条请求包含 main.ts');
}

// ── 提取工具调用 ──

console.log('提取工具调用');

{
  const messages: MessageParam[] = [
    { role: 'user', content: '读取 config.ts' },
    {
      role: 'assistant',
      content: [
        { type: 'text', text: '我来读取文件' },
        { type: 'tool_use', id: 'tc1', name: 'Read', input: { file_path: 'src/config.ts' } },
      ],
    },
    {
      role: 'user',
      content: [
        { type: 'tool_result', tool_use_id: 'tc1', content: 'export const config = {}' },
      ],
    },
    {
      role: 'assistant',
      content: [
        { type: 'text', text: '文件内容如上' },
        { type: 'tool_use', id: 'tc2', name: 'Edit', input: { file_path: 'src/config.ts', old_string: '{}', new_string: '{ debug: true }' } },
      ],
    },
    {
      role: 'user',
      content: [
        { type: 'tool_result', tool_use_id: 'tc2', content: '已编辑' },
      ],
    },
  ];

  const digest = ConversationSummarizer.digest(messages);
  assertEq(digest.toolCalls.length, 2, '2 个工具调用');
  assertEq(digest.toolCalls[0].name, 'Read', '第一个工具是 Read');
  assertEq(digest.toolCalls[1].name, 'Edit', '第二个工具是 Edit');
  assert(digest.toolCalls[0].args['file_path'] === 'src/config.ts', 'Read 的 file_path');
}

// ── 提取修改的文件 ──

console.log('提取修改的文件');

{
  const messages: MessageParam[] = [
    { role: 'user', content: '修改文件' },
    {
      role: 'assistant',
      content: [
        { type: 'tool_use', id: 'tc1', name: 'Write', input: { file_path: '/src/a.ts', content: 'hello' } },
      ],
    },
    {
      role: 'user',
      content: [{ type: 'tool_result', tool_use_id: 'tc1', content: 'ok' }],
    },
    {
      role: 'assistant',
      content: [
        { type: 'tool_use', id: 'tc2', name: 'Edit', input: { file_path: '/src/b.ts', old_string: 'x', new_string: 'y' } },
      ],
    },
    {
      role: 'user',
      content: [{ type: 'tool_result', tool_use_id: 'tc2', content: 'ok' }],
    },
    {
      role: 'assistant',
      content: [
        { type: 'tool_use', id: 'tc3', name: 'Bash', input: { command: 'echo hello' } },
      ],
    },
    {
      role: 'user',
      content: [{ type: 'tool_result', tool_use_id: 'tc3', content: 'hello' }],
    },
    {
      role: 'assistant',
      content: [
        { type: 'tool_use', id: 'tc4', name: 'Read', input: { file_path: '/src/c.ts' } },
      ],
    },
    {
      role: 'user',
      content: [{ type: 'tool_result', tool_use_id: 'tc4', content: 'content' }],
    },
  ];

  const digest = ConversationSummarizer.digest(messages);
  // Write 和 Edit 是写操作
  assert(digest.filesModified.includes('/src/a.ts'), 'Write 的文件被记录');
  assert(digest.filesModified.includes('/src/b.ts'), 'Edit 的文件被记录');
  // Read 是只读操作，不算修改
  assert(!digest.filesModified.includes('/src/c.ts'), 'Read 的文件不算修改');
  // 读取的文件单独记录
  assert(digest.filesRead.includes('/src/c.ts'), 'Read 的文件记录在 filesRead');
}

// ── 工具调用计数 ──

console.log('工具调用计数');

{
  const messages: MessageParam[] = [
    { role: 'user', content: 'do stuff' },
    {
      role: 'assistant',
      content: [
        { type: 'tool_use', id: 'tc1', name: 'Read', input: { file_path: 'a.ts' } },
        { type: 'tool_use', id: 'tc2', name: 'Read', input: { file_path: 'b.ts' } },
      ],
    },
    {
      role: 'user',
      content: [
        { type: 'tool_result', tool_use_id: 'tc1', content: '1' },
        { type: 'tool_result', tool_use_id: 'tc2', content: '2' },
      ],
    },
    {
      role: 'assistant',
      content: [
        { type: 'tool_use', id: 'tc3', name: 'Grep', input: { pattern: 'foo' } },
      ],
    },
    {
      role: 'user',
      content: [{ type: 'tool_result', tool_use_id: 'tc3', content: 'found' }],
    },
  ];

  const counts = ConversationSummarizer.toolCallCounts(messages);
  assertEq(counts.get('Read'), 2, 'Read 调用 2 次');
  assertEq(counts.get('Grep'), 1, 'Grep 调用 1 次');
}

// ── 格式化摘要 ──

console.log('格式化摘要');

{
  const messages: MessageParam[] = [
    { role: 'user', content: '帮我重构 utils.ts' },
    {
      role: 'assistant',
      content: [
        { type: 'text', text: '好的' },
        { type: 'tool_use', id: 'tc1', name: 'Read', input: { file_path: 'utils.ts' } },
      ],
    },
    {
      role: 'user',
      content: [{ type: 'tool_result', tool_use_id: 'tc1', content: '...' }],
    },
    {
      role: 'assistant',
      content: [
        { type: 'tool_use', id: 'tc2', name: 'Edit', input: { file_path: 'utils.ts', old_string: 'a', new_string: 'b' } },
      ],
    },
    {
      role: 'user',
      content: [{ type: 'tool_result', tool_use_id: 'tc2', content: 'ok' }],
    },
    { role: 'assistant', content: '重构完成' },
  ];

  const text = ConversationSummarizer.formatDigest(messages);
  assert(typeof text === 'string', '返回字符串');
  assert(text.includes('utils.ts'), '包含文件名');
  assert(text.includes('Read'), '包含 Read');
  assert(text.includes('Edit'), '包含 Edit');
  assert(text.includes('重构'), '包含用户请求');
}

// ── 错误的工具结果 ──

console.log('错误工具结果');

{
  const messages: MessageParam[] = [
    { role: 'user', content: 'test' },
    {
      role: 'assistant',
      content: [
        { type: 'tool_use', id: 'tc1', name: 'Bash', input: { command: 'false' } },
      ],
    },
    {
      role: 'user',
      content: [
        { type: 'tool_result', tool_use_id: 'tc1', content: 'exit code 1', is_error: true } as any,
      ],
    },
  ];

  const digest = ConversationSummarizer.digest(messages);
  assertEq(digest.errorCount, 1, '1 个错误');
}

// ── 结果 ──

console.log(`\n结果: ${passed} passed, ${failed} failed`);
process.exit(failed > 0 ? 1 : 0);
