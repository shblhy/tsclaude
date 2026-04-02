/**
 * 测试：tool_result_formatter - 工具结果格式化器
 *
 * Cycle 78：格式化不同工具的输出、截断长结果、错误格式化、JSON 美化
 */

import {
  ToolResultFormatter,
  type FormatOptions,
} from '../src/services/tool_result_formatter.js';

let passed = 0;
let failed = 0;

function assert(condition: boolean, msg: string): void {
  if (condition) { passed++; } else { failed++; console.error(`  FAIL: ${msg}`); }
}

function assertEq<T>(actual: T, expected: T, msg: string): void {
  if (actual === expected) { passed++; } else { failed++; console.error(`  FAIL: ${msg} — got ${JSON.stringify(actual)}, expected ${JSON.stringify(expected)}`); }
}

// ── 纯文本格式化 ──

console.log('纯文本');

{
  const result = ToolResultFormatter.format('Read', 'file content here');
  assert(typeof result === 'string', '返回字符串');
  assert(result.includes('file content here'), '包含内容');
}

// ── JSON 美化 ──

console.log('JSON 美化');

{
  const json = '{"name":"test","value":42}';
  const result = ToolResultFormatter.format('Grep', json, { prettyJson: true });
  assert(result.includes('"name"'), '包含 key');
  assert(result.includes('42'), '包含 value');
}

// ── 长结果截断 ──

console.log('长结果截断');

{
  const long = 'x'.repeat(5000);
  const result = ToolResultFormatter.format('Bash', long, { maxLength: 200 });
  assert(result.length < 5000, '截断后更短');
  assert(result.includes('[output truncated'), '包含截断标记');
}

// ── 不截断短结果 ──

console.log('短结果不截断');

{
  const short = 'hello world';
  const result = ToolResultFormatter.format('Bash', short, { maxLength: 200 });
  assertEq(result, short, '短结果不变');
}

// ── 错误结果格式化 ──

console.log('错误结果');

{
  const result = ToolResultFormatter.formatError('Bash', 'command not found', 127);
  assert(result.includes('command not found'), '包含错误信息');
  assert(result.includes('127'), '包含退出码');
}

// ── 空结果 ──

console.log('空结果');

{
  const result = ToolResultFormatter.format('Bash', '');
  assertEq(result, '(no output)', '空结果显示提示');
}

// ── formatSummary ──

console.log('formatSummary');

{
  const summary = ToolResultFormatter.formatSummary('Read', '/tmp/test.ts', 150);
  assert(summary.includes('Read'), '包含工具名');
  assert(summary.includes('test.ts'), '包含文件名');
}

// ── formatDuration ──

console.log('formatDuration');

{
  assertEq(ToolResultFormatter.formatDuration(500), '500ms', '毫秒');
  assertEq(ToolResultFormatter.formatDuration(1500), '1.5s', '秒');
  assertEq(ToolResultFormatter.formatDuration(65000), '1m 5s', '分秒');
  assertEq(ToolResultFormatter.formatDuration(0), '0ms', '零');
}

// ── formatBytes ──

console.log('formatBytes');

{
  assertEq(ToolResultFormatter.formatBytes(0), '0 B', '零字节');
  assertEq(ToolResultFormatter.formatBytes(100), '100 B', '字节');
  assertEq(ToolResultFormatter.formatBytes(1024), '1.00 KB', 'KB');
  assertEq(ToolResultFormatter.formatBytes(1048576), '1.00 MB', 'MB');
}

// ── 结果 ──

console.log(`\n结果: ${passed} passed, ${failed} failed`);
process.exit(failed > 0 ? 1 : 0);
