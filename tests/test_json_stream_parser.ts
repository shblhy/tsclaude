/**
 * 测试：json_stream_parser - JSON 流式解析器
 *
 * Cycle 77：完整 JSON、分块 JSON、多个对象、错误恢复、嵌套
 */

import { JSONStreamParser } from '../src/infra/json_stream_parser.js';

let passed = 0;
let failed = 0;

function assert(condition: boolean, msg: string): void {
  if (condition) { passed++; } else { failed++; console.error(`  FAIL: ${msg}`); }
}

function assertEq<T>(actual: T, expected: T, msg: string): void {
  if (actual === expected) { passed++; } else { failed++; console.error(`  FAIL: ${msg} — got ${JSON.stringify(actual)}, expected ${JSON.stringify(expected)}`); }
}

// ── 完整 JSON ──

console.log('完整 JSON');

{
  const results: any[] = [];
  const parser = new JSONStreamParser((obj) => results.push(obj));

  parser.feed('{"type":"message","id":"123"}');

  assertEq(results.length, 1, '1 个对象');
  assertEq(results[0].type, 'message', 'type 字段');
  assertEq(results[0].id, '123', 'id 字段');
}

// ── 分块输入 ──

console.log('分块输入');

{
  const results: any[] = [];
  const parser = new JSONStreamParser((obj) => results.push(obj));

  parser.feed('{"na');
  parser.feed('me":"');
  parser.feed('test"}');

  assertEq(results.length, 1, '分块后 1 个对象');
  assertEq(results[0].name, 'test', '分块解析正确');
}

// ── 多个 JSON 对象 ──

console.log('多个对象');

{
  const results: any[] = [];
  const parser = new JSONStreamParser((obj) => results.push(obj));

  parser.feed('{"a":1}{"b":2}{"c":3}');

  assertEq(results.length, 3, '3 个对象');
  assertEq(results[0].a, 1, '第一个');
  assertEq(results[1].b, 2, '第二个');
  assertEq(results[2].c, 3, '第三个');
}

// ── 嵌套对象 ──

console.log('嵌套对象');

{
  const results: any[] = [];
  const parser = new JSONStreamParser((obj) => results.push(obj));

  parser.feed('{"data":{"nested":true},"arr":[1,2]}');

  assertEq(results.length, 1, '1 个嵌套对象');
  assertEq(results[0].data.nested, true, '嵌套值');
  assertEq(results[0].arr.length, 2, '数组长度');
}

// ── 字符串中的花括号 ──

console.log('字符串中的花括号');

{
  const results: any[] = [];
  const parser = new JSONStreamParser((obj) => results.push(obj));

  parser.feed('{"text":"hello { world }"}');

  assertEq(results.length, 1, '字符串内花括号不干扰');
  assertEq(results[0].text, 'hello { world }', '字符串内容正确');
}

// ── 转义引号 ──

console.log('转义引号');

{
  const results: any[] = [];
  const parser = new JSONStreamParser((obj) => results.push(obj));

  parser.feed('{"text":"say \\"hello\\""}');

  assertEq(results.length, 1, '转义引号不干扰');
  assertEq(results[0].text, 'say "hello"', '转义引号正确');
}

// ── 无效 JSON 跳过 ──

console.log('无效 JSON');

{
  const results: any[] = [];
  const errors: string[] = [];
  const parser = new JSONStreamParser(
    (obj) => results.push(obj),
    (err) => errors.push(err),
  );

  parser.feed('{invalid}{"valid":true}');

  assertEq(results.length, 1, '跳过无效，解析有效');
  assertEq(results[0].valid, true, '有效对象正确');
  assert(errors.length > 0, '报告了错误');
}

// ── 空输入 ──

console.log('空输入');

{
  const results: any[] = [];
  const parser = new JSONStreamParser((obj) => results.push(obj));

  parser.feed('');
  parser.feed('   ');

  assertEq(results.length, 0, '空输入无结果');
}

// ── reset ──

console.log('reset');

{
  const results: any[] = [];
  const parser = new JSONStreamParser((obj) => results.push(obj));

  parser.feed('{"partial":');
  parser.reset();
  parser.feed('{"fresh":true}');

  assertEq(results.length, 1, 'reset 后只有新对象');
  assertEq(results[0].fresh, true, 'reset 后新对象正确');
}

// ── 结果 ──

console.log(`\n结果: ${passed} passed, ${failed} failed`);
process.exit(failed > 0 ? 1 : 0);
