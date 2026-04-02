/**
 * 测试：sanitize_path - 路径安全化
 *
 * Cycle 62：特殊字符替换、长路径截断+哈希、边界情况
 */

import { sanitizePath } from '../src/infra/sanitize_path.js';

let passed = 0;
let failed = 0;

function assert(condition: boolean, msg: string): void {
  if (condition) { passed++; } else { failed++; console.error(`  FAIL: ${msg}`); }
}

function assertEq<T>(actual: T, expected: T, msg: string): void {
  if (actual === expected) { passed++; } else { failed++; console.error(`  FAIL: ${msg} — got ${JSON.stringify(actual)}, expected ${JSON.stringify(expected)}`); }
}

// ── 基本转换 ──

console.log('基本转换');

{
  assertEq(sanitizePath('hello'), 'hello', '纯字母不变');
  assertEq(sanitizePath('abc123'), 'abc123', '字母数字不变');
  assertEq(sanitizePath('Hello World'), 'Hello-World', '空格替换为连字符');
  assertEq(sanitizePath('/usr/local/bin'), '-usr-local-bin', '斜杠替换为连字符');
}

// ── 特殊字符 ──

console.log('特殊字符');

{
  assertEq(sanitizePath('a.b.c'), 'a-b-c', '点替换');
  assertEq(sanitizePath('foo@bar#baz'), 'foo-bar-baz', '@# 替换');
  assertEq(sanitizePath('file name (copy).txt'), 'file-name--copy--txt', '括号空格替换');
  assertEq(sanitizePath('中文路径'), '----', '非 ASCII 全替换');
}

// ── 边界情况 ──

console.log('边界情况');

{
  assertEq(sanitizePath(''), '', '空字符串');
  assertEq(sanitizePath('a'), 'a', '单字符');
  assertEq(sanitizePath('---'), '---', '纯连字符不变');
}

// ── 长路径截断 ──

console.log('长路径截断');

{
  // 200 字符以内不截断
  const short = 'a'.repeat(200);
  assertEq(sanitizePath(short), short, '200 字符不截断');
  assertEq(sanitizePath(short).length, 200, '长度 200');

  // 超过 200 字符，截断并加哈希
  const long = 'x'.repeat(300);
  const result = sanitizePath(long);
  assert(result.length < 300, '截断后更短');
  assert(result.startsWith('x'.repeat(200)), '前 200 字符保留');
  assert(result.length > 200, '附加了哈希后缀');
  assert(result.includes('-'), '截断部分有连字符分隔');

  // 不同长字符串产生不同结果
  const long2 = 'y'.repeat(300);
  const result2 = sanitizePath(long2);
  assert(result !== result2, '不同输入不同哈希');
}

// ── 一致性 ──

console.log('一致性');

{
  const input = '/Users/test/project/some-really-long-path';
  const r1 = sanitizePath(input);
  const r2 = sanitizePath(input);
  assertEq(r1, r2, '相同输入相同输出');
}

// ── 结果 ──

console.log(`\n结果: ${passed} passed, ${failed} failed`);
process.exit(failed > 0 ? 1 : 0);
