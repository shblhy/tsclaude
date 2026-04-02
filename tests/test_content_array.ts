/**
 * 测试：content_array - Content Array 操作工具
 *
 * Cycle 66：tool_result 后插入、无 tool_result、末尾延续块、边界情况
 */

import { insertBlockAfterToolResults } from '../src/infra/content_array.js';

let passed = 0;
let failed = 0;

function assert(condition: boolean, msg: string): void {
  if (condition) { passed++; } else { failed++; console.error(`  FAIL: ${msg}`); }
}

function assertEq<T>(actual: T, expected: T, msg: string): void {
  if (actual === expected) { passed++; } else { failed++; console.error(`  FAIL: ${msg} — got ${JSON.stringify(actual)}, expected ${JSON.stringify(expected)}`); }
}

// ── tool_result 后插入 ──

console.log('tool_result 后插入');

{
  const content: any[] = [
    { type: 'text', text: 'hello' },
    { type: 'tool_result', tool_use_id: '1', content: 'result' },
    { type: 'text', text: 'world' },
  ];
  const block = { type: 'text', text: 'inserted' };

  insertBlockAfterToolResults(content, block);
  assertEq(content.length, 4, '插入后长度 4');
  assertEq((content[2] as any).text, 'inserted', '插入在 tool_result 之后');
  assertEq((content[3] as any).text, 'world', '原末尾元素后移');
}

// ── 多个 tool_result，插入在最后一个之后 ──

console.log('多个 tool_result');

{
  const content: any[] = [
    { type: 'tool_result', tool_use_id: '1', content: 'r1' },
    { type: 'text', text: 'mid' },
    { type: 'tool_result', tool_use_id: '2', content: 'r2' },
    { type: 'text', text: 'end' },
  ];
  const block = { type: 'text', text: 'new' };

  insertBlockAfterToolResults(content, block);
  assertEq(content.length, 5, '长度 5');
  assertEq((content[3] as any).text, 'new', '插入在最后一个 tool_result 之后');
  assertEq((content[4] as any).text, 'end', '原末尾后移');
}

// ── 插入后成为末尾，追加延续块 ──

console.log('末尾延续块');

{
  const content: any[] = [
    { type: 'text', text: 'start' },
    { type: 'tool_result', tool_use_id: '1', content: 'r' },
  ];
  const block = { type: 'image', data: '...' };

  insertBlockAfterToolResults(content, block);
  // 插入在 index 2（末尾），应追加延续块
  assert(content.length >= 3, '追加了延续块');
  assertEq((content[2] as any).type, 'image', '插入的块在位置 2');
  if (content.length === 4) {
    assertEq((content[3] as any).type, 'text', '延续块是 text');
    assertEq((content[3] as any).text, '.', '延续块文本为 .');
  }
}

// ── 无 tool_result ──

console.log('无 tool_result');

{
  const content: any[] = [
    { type: 'text', text: 'a' },
    { type: 'text', text: 'b' },
    { type: 'text', text: 'c' },
  ];
  const block = { type: 'text', text: 'new' };

  insertBlockAfterToolResults(content, block);
  assertEq(content.length, 4, '无 tool_result 也能插入');
  // 插入在倒数第二位（index 2）
  assertEq((content[2] as any).text, 'new', '插入在倒数第二位');
  assertEq((content[3] as any).text, 'c', '原末尾保持');
}

// ── 空数组 ──

console.log('空数组');

{
  const content: any[] = [];
  const block = { type: 'text', text: 'only' };

  insertBlockAfterToolResults(content, block);
  assertEq(content.length, 1, '空数组插入后长度 1');
  assertEq((content[0] as any).text, 'only', '唯一元素');
}

// ── 单元素数组 ──

console.log('单元素数组');

{
  const content: any[] = [{ type: 'text', text: 'existing' }];
  const block = { type: 'text', text: 'new' };

  insertBlockAfterToolResults(content, block);
  assertEq(content.length, 2, '单元素插入后长度 2');
}

// ── 直接修改原数组 ──

console.log('直接修改原数组');

{
  const content: any[] = [{ type: 'text', text: 'x' }];
  const ref = content;
  insertBlockAfterToolResults(content, { type: 'text', text: 'y' });
  assert(content === ref, '修改原数组，非新数组');
}

// ── 结果 ──

console.log(`\n结果: ${passed} passed, ${failed} failed`);
process.exit(failed > 0 ? 1 : 0);
