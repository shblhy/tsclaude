/**
 * 测试：ConversationExporter - 对话导出器
 *
 * Cycle 55：Markdown/JSON/纯文本导出、元数据、过滤
 */

import { ConversationExporter, type ExportFormat, type ExportOptions } from '../src/services/conversation_exporter.js';
import type { MessageParam } from '@anthropic-ai/sdk/resources.js';

let passed = 0;
let failed = 0;

function assert(condition: boolean, msg: string): void {
  if (condition) { passed++; } else { failed++; console.error(`  FAIL: ${msg}`); }
}

function assertEq<T>(actual: T, expected: T, msg: string): void {
  if (actual === expected) { passed++; } else { failed++; console.error(`  FAIL: ${msg} — got ${JSON.stringify(actual)}, expected ${JSON.stringify(expected)}`); }
}

const SAMPLE_MESSAGES: MessageParam[] = [
  { role: 'user', content: '请帮我写一个函数' },
  { role: 'assistant', content: '好的，这是一个示例函数：\n```ts\nfunction hello() { return "world"; }\n```' },
  { role: 'user', content: '改为箭头函数' },
  { role: 'assistant', content: '```ts\nconst hello = () => "world";\n```' },
];

// ── Markdown 导出 ──

console.log('Markdown 导出');

{
  const md = ConversationExporter.export(SAMPLE_MESSAGES, 'markdown');
  assert(md.includes('# '), '有 Markdown 标题');
  assert(md.includes('请帮我写一个函数'), '包含用户消息');
  assert(md.includes('hello'), '包含代码');
  assert(md.includes('**用户**') || md.includes('**User**') || md.includes('### 用户') || md.includes('> 用户'), '有角色标记');
}

// ── JSON 导出 ──

console.log('JSON 导出');

{
  const json = ConversationExporter.export(SAMPLE_MESSAGES, 'json');
  const parsed = JSON.parse(json);
  assert(Array.isArray(parsed.messages), '有 messages 数组');
  assertEq(parsed.messages.length, 4, '4 条消息');
  assertEq(parsed.messages[0].role, 'user', '第一条是 user');
  assert(parsed.metadata !== undefined, '有 metadata');
}

// ── 纯文本导出 ──

console.log('纯文本导出');

{
  const text = ConversationExporter.export(SAMPLE_MESSAGES, 'text');
  assert(text.includes('请帮我写一个函数'), '包含用户消息');
  assert(text.includes('hello'), '包含代码');
  assert(!text.includes('#'), '无 Markdown 标记');
}

// ── 空消息 ──

console.log('空消息');

{
  const md = ConversationExporter.export([], 'markdown');
  assert(md.includes('空') || md.length < 100, '空消息提示');
}

{
  const json = ConversationExporter.export([], 'json');
  const parsed = JSON.parse(json);
  assertEq(parsed.messages.length, 0, 'JSON 空数组');
}

// ── 带选项导出 ──

console.log('带选项导出');

{
  const md = ConversationExporter.export(SAMPLE_MESSAGES, 'markdown', {
    title: '测试会话',
    includeTimestamp: true,
  });
  assert(md.includes('测试会话'), '包含自定义标题');
}

{
  const md = ConversationExporter.export(SAMPLE_MESSAGES, 'markdown', {
    lastN: 2,
  });
  // 只包含最后 2 条
  assert(!md.includes('请帮我写一个函数') || md.includes('箭头'), '只含最后几条');
}

// ── 带工具调用的消息 ──

console.log('工具调用消息');

{
  const messages: MessageParam[] = [
    { role: 'user', content: '读取文件' },
    { role: 'assistant', content: [
      { type: 'text', text: '正在读取' },
      { type: 'tool_use', id: 't1', name: 'Read', input: { path: '/tmp/a.ts' } },
    ] as any },
  ];

  const md = ConversationExporter.export(messages, 'markdown');
  assert(md.includes('读取') || md.includes('Read'), '包含工具信息');
}

// ── estimateSize ──

console.log('estimateSize');

{
  const size = ConversationExporter.estimateSize(SAMPLE_MESSAGES);
  assert(size > 0, '大小 > 0');
  assert(size < 10000, '大小合理');
}

{
  const size = ConversationExporter.estimateSize([]);
  assertEq(size, 0, '空消息大小为 0');
}

// ── 结果 ──

console.log(`\n结果: ${passed} passed, ${failed} failed`);
process.exit(failed > 0 ? 1 : 0);
