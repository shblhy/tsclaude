/**
 * 测试：response_parser - API 响应解析器
 *
 * Cycle 72：解析 Claude API 响应中的文本、工具调用、停止原因、用量
 */

import {
  ResponseParser,
  type ParsedResponse,
  type TextBlock,
  type ToolUseBlock,
} from '../src/services/response_parser.js';

let passed = 0;
let failed = 0;

function assert(condition: boolean, msg: string): void {
  if (condition) { passed++; } else { failed++; console.error(`  FAIL: ${msg}`); }
}

function assertEq<T>(actual: T, expected: T, msg: string): void {
  if (actual === expected) { passed++; } else { failed++; console.error(`  FAIL: ${msg} — got ${JSON.stringify(actual)}, expected ${JSON.stringify(expected)}`); }
}

// ── 纯文本响应 ──

console.log('纯文本响应');

{
  const response = {
    id: 'msg_123',
    type: 'message',
    role: 'assistant',
    content: [
      { type: 'text', text: 'Hello, world!' },
    ],
    stop_reason: 'end_turn',
    usage: { input_tokens: 10, output_tokens: 5 },
  };

  const parsed = ResponseParser.parse(response);
  assertEq(parsed.text, 'Hello, world!', '提取文本');
  assertEq(parsed.toolCalls.length, 0, '无工具调用');
  assertEq(parsed.stopReason, 'end_turn', '停止原因');
  assertEq(parsed.inputTokens, 10, '输入 token');
  assertEq(parsed.outputTokens, 5, '输出 token');
  assertEq(parsed.id, 'msg_123', '消息 ID');
}

// ── 工具调用响应 ──

console.log('工具调用响应');

{
  const response = {
    id: 'msg_456',
    type: 'message',
    role: 'assistant',
    content: [
      { type: 'text', text: 'Let me read that file.' },
      {
        type: 'tool_use',
        id: 'tu_001',
        name: 'Read',
        input: { file_path: '/tmp/test.ts' },
      },
    ],
    stop_reason: 'tool_use',
    usage: { input_tokens: 20, output_tokens: 30 },
  };

  const parsed = ResponseParser.parse(response);
  assertEq(parsed.text, 'Let me read that file.', '有文本');
  assertEq(parsed.toolCalls.length, 1, '1 个工具调用');
  assertEq(parsed.toolCalls[0].name, 'Read', '工具名');
  assertEq(parsed.toolCalls[0].id, 'tu_001', '工具 ID');
  assertEq((parsed.toolCalls[0].input as any).file_path, '/tmp/test.ts', '工具参数');
  assertEq(parsed.stopReason, 'tool_use', '停止原因为 tool_use');
  assert(parsed.hasToolUse, 'hasToolUse=true');
}

// ── 多个工具调用 ──

console.log('多个工具调用');

{
  const response = {
    id: 'msg_789',
    type: 'message',
    role: 'assistant',
    content: [
      { type: 'tool_use', id: 'tu_1', name: 'Read', input: { file_path: 'a.ts' } },
      { type: 'tool_use', id: 'tu_2', name: 'Grep', input: { pattern: 'hello' } },
    ],
    stop_reason: 'tool_use',
    usage: { input_tokens: 15, output_tokens: 25 },
  };

  const parsed = ResponseParser.parse(response);
  assertEq(parsed.toolCalls.length, 2, '2 个工具调用');
  assertEq(parsed.toolCalls[0].name, 'Read', '第一个工具');
  assertEq(parsed.toolCalls[1].name, 'Grep', '第二个工具');
  assertEq(parsed.text, '', '无文本内容');
}

// ── 空内容 ──

console.log('空内容');

{
  const response = {
    id: 'msg_empty',
    type: 'message',
    role: 'assistant',
    content: [],
    stop_reason: 'end_turn',
    usage: { input_tokens: 5, output_tokens: 0 },
  };

  const parsed = ResponseParser.parse(response);
  assertEq(parsed.text, '', '空内容无文本');
  assertEq(parsed.toolCalls.length, 0, '空内容无工具');
  assert(!parsed.hasToolUse, 'hasToolUse=false');
}

// ── 多段文本 ──

console.log('多段文本');

{
  const response = {
    id: 'msg_multi',
    type: 'message',
    role: 'assistant',
    content: [
      { type: 'text', text: 'Part 1. ' },
      { type: 'text', text: 'Part 2.' },
    ],
    stop_reason: 'end_turn',
    usage: { input_tokens: 8, output_tokens: 12 },
  };

  const parsed = ResponseParser.parse(response);
  assertEq(parsed.text, 'Part 1. Part 2.', '多段文本拼接');
}

// ── extractText 辅助 ──

console.log('extractText');

{
  const blocks = [
    { type: 'text', text: 'Hello ' },
    { type: 'tool_use', id: 't1', name: 'X', input: {} },
    { type: 'text', text: 'World' },
  ];

  assertEq(ResponseParser.extractText(blocks), 'Hello World', '跳过非文本块拼接');
}

// ── extractToolCalls ──

console.log('extractToolCalls');

{
  const blocks = [
    { type: 'text', text: 'intro' },
    { type: 'tool_use', id: 't1', name: 'Bash', input: { command: 'ls' } },
  ];

  const tools = ResponseParser.extractToolCalls(blocks);
  assertEq(tools.length, 1, '提取 1 个工具');
  assertEq(tools[0].name, 'Bash', '工具名 Bash');
}

// ── 缺失字段容错 ──

console.log('缺失字段容错');

{
  const response = {
    content: [{ type: 'text', text: 'ok' }],
  };

  const parsed = ResponseParser.parse(response as any);
  assertEq(parsed.text, 'ok', '缺失字段仍提取文本');
  assertEq(parsed.inputTokens, 0, '缺失 usage 默认 0');
  assertEq(parsed.outputTokens, 0, '缺失 usage 默认 0');
  assertEq(parsed.stopReason, '', '缺失 stop_reason 默认空');
}

// ── 结果 ──

console.log(`\n结果: ${passed} passed, ${failed} failed`);
process.exit(failed > 0 ? 1 : 0);
