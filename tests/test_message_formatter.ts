/**
 * 测试：MessageFormatter - 消息格式化器
 *
 * Cycle 33：将 Anthropic API 消息转为人类可读文本
 */

import { MessageFormatter } from '../src/services/message_formatter.js';
import type { MessageParam } from '@anthropic-ai/sdk/resources.js';

let passed = 0;
let failed = 0;

function assert(condition: boolean, msg: string): void {
  if (condition) { passed++; } else { failed++; console.error(`  FAIL: ${msg}`); }
}

function assertEq<T>(actual: T, expected: T, msg: string): void {
  if (actual === expected) { passed++; } else { failed++; console.error(`  FAIL: ${msg} — got ${JSON.stringify(actual)}, expected ${JSON.stringify(expected)}`); }
}

// ── 空消息 ──

console.log('空消息');

{
  const text = MessageFormatter.format([]);
  assertEq(text, '', '空数组返回空字符串');
}

// ── 纯文本对话 ──

console.log('纯文本对话');

{
  const messages: MessageParam[] = [
    { role: 'user', content: '你好' },
    { role: 'assistant', content: '你好！有什么可以帮助你的？' },
  ];
  const text = MessageFormatter.format(messages);
  assert(text.includes('你好'), '包含用户消息');
  assert(text.includes('帮助'), '包含助手消息');
  assert(text.includes('User') || text.includes('用户'), '有用户标签');
  assert(text.includes('Assistant') || text.includes('助手'), '有助手标签');
}

// ── 工具调用 ──

console.log('工具调用');

{
  const messages: MessageParam[] = [
    { role: 'user', content: '读取文件' },
    {
      role: 'assistant',
      content: [
        { type: 'text', text: '让我来读取' },
        { type: 'tool_use', id: 'tc1', name: 'Read', input: { file_path: 'src/main.ts' } },
      ],
    },
    {
      role: 'user',
      content: [
        { type: 'tool_result', tool_use_id: 'tc1', content: 'const x = 1;' },
      ],
    },
  ];
  const text = MessageFormatter.format(messages);
  assert(text.includes('Read'), '包含工具名');
  assert(text.includes('main.ts'), '包含文件路径');
  assert(text.includes('const x = 1'), '包含工具结果');
}

// ── 多个工具调用 ──

console.log('多个工具调用');

{
  const messages: MessageParam[] = [
    { role: 'user', content: 'search' },
    {
      role: 'assistant',
      content: [
        { type: 'tool_use', id: 'tc1', name: 'Grep', input: { pattern: 'TODO' } },
        { type: 'tool_use', id: 'tc2', name: 'Glob', input: { pattern: '*.ts' } },
      ],
    },
    {
      role: 'user',
      content: [
        { type: 'tool_result', tool_use_id: 'tc1', content: 'found 3 matches' },
        { type: 'tool_result', tool_use_id: 'tc2', content: '10 files' },
      ],
    },
  ];
  const text = MessageFormatter.format(messages);
  assert(text.includes('Grep'), '包含 Grep');
  assert(text.includes('Glob'), '包含 Glob');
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
        { type: 'tool_result', tool_use_id: 'tc1', content: 'exit 1', is_error: true } as any,
      ],
    },
  ];
  const text = MessageFormatter.format(messages);
  assert(text.includes('错误') || text.includes('error') || text.includes('ERROR'), '标记错误');
}

// ── formatCompact 紧凑格式 ──

console.log('紧凑格式');

{
  const messages: MessageParam[] = [
    { role: 'user', content: '一个很长的消息'.repeat(50) },
    { role: 'assistant', content: '一个很长的回复'.repeat(50) },
  ];
  const text = MessageFormatter.formatCompact(messages, 100);
  assert(text.length < 500, '紧凑格式有长度限制');
}

// ── formatMarkdown ──

console.log('Markdown 格式');

{
  const messages: MessageParam[] = [
    { role: 'user', content: '帮我写代码' },
    { role: 'assistant', content: '好的，这是代码：\n```ts\nconst x = 1;\n```' },
  ];
  const text = MessageFormatter.formatMarkdown(messages);
  assert(text.includes('##') || text.includes('**'), '有 Markdown 格式标记');
  assert(text.includes('const x = 1'), '保留代码内容');
}

// ── 只格式化最后 N 条 ──

console.log('格式化最后 N 条');

{
  const messages: MessageParam[] = [
    { role: 'user', content: 'first' },
    { role: 'assistant', content: 'reply1' },
    { role: 'user', content: 'second' },
    { role: 'assistant', content: 'reply2' },
    { role: 'user', content: 'third' },
    { role: 'assistant', content: 'reply3' },
  ];
  const text = MessageFormatter.format(messages, { lastN: 2 });
  assert(!text.includes('first'), '不包含第一条');
  assert(text.includes('third'), '包含最后的用户消息');
  assert(text.includes('reply3'), '包含最后的助手回复');
}

// ── 结果 ──

console.log(`\n结果: ${passed} passed, ${failed} failed`);
process.exit(failed > 0 ? 1 : 0);
