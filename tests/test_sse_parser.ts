/**
 * 测试：sse_parser - Server-Sent Events 解析器
 *
 * Cycle 74：解析 SSE 流、事件类型、data 字段、多行 data、空行、注释
 */

import { SSEParser, type SSEEvent } from '../src/infra/sse_parser.js';

let passed = 0;
let failed = 0;

function assert(condition: boolean, msg: string): void {
  if (condition) { passed++; } else { failed++; console.error(`  FAIL: ${msg}`); }
}

function assertEq<T>(actual: T, expected: T, msg: string): void {
  if (actual === expected) { passed++; } else { failed++; console.error(`  FAIL: ${msg} — got ${JSON.stringify(actual)}, expected ${JSON.stringify(expected)}`); }
}

// ── 基本事件 ──

console.log('基本事件');

{
  const events: SSEEvent[] = [];
  const parser = new SSEParser((e) => events.push(e));

  parser.feed('event: message_start\ndata: {"type":"message_start"}\n\n');

  assertEq(events.length, 1, '1 个事件');
  assertEq(events[0].event, 'message_start', '事件类型');
  assertEq(events[0].data, '{"type":"message_start"}', 'data 内容');
}

// ── 多个事件 ──

console.log('多个事件');

{
  const events: SSEEvent[] = [];
  const parser = new SSEParser((e) => events.push(e));

  parser.feed('event: a\ndata: 1\n\nevent: b\ndata: 2\n\n');

  assertEq(events.length, 2, '2 个事件');
  assertEq(events[0].event, 'a', '第一个事件');
  assertEq(events[1].event, 'b', '第二个事件');
}

// ── 分块输入 ──

console.log('分块输入');

{
  const events: SSEEvent[] = [];
  const parser = new SSEParser((e) => events.push(e));

  parser.feed('event: te');
  parser.feed('st\ndata: hel');
  parser.feed('lo\n\n');

  assertEq(events.length, 1, '跨块解析');
  assertEq(events[0].event, 'test', '跨块事件类型');
  assertEq(events[0].data, 'hello', '跨块 data');
}

// ── 多行 data ──

console.log('多行 data');

{
  const events: SSEEvent[] = [];
  const parser = new SSEParser((e) => events.push(e));

  parser.feed('event: msg\ndata: line1\ndata: line2\ndata: line3\n\n');

  assertEq(events.length, 1, '1 个事件');
  assertEq(events[0].data, 'line1\nline2\nline3', '多行 data 拼接');
}

// ── 无 event 字段 ──

console.log('无 event 字段');

{
  const events: SSEEvent[] = [];
  const parser = new SSEParser((e) => events.push(e));

  parser.feed('data: plain\n\n');

  assertEq(events.length, 1, '无 event 也解析');
  assertEq(events[0].event, '', '默认空 event');
  assertEq(events[0].data, 'plain', 'data 正确');
}

// ── 注释行（:开头） ──

console.log('注释行');

{
  const events: SSEEvent[] = [];
  const parser = new SSEParser((e) => events.push(e));

  parser.feed(': this is a comment\nevent: real\ndata: value\n\n');

  assertEq(events.length, 1, '注释被忽略');
  assertEq(events[0].event, 'real', '实际事件');
}

// ── 空 data ──

console.log('空 data');

{
  const events: SSEEvent[] = [];
  const parser = new SSEParser((e) => events.push(e));

  parser.feed('event: ping\ndata: \n\n');

  assertEq(events.length, 1, '空 data 事件');
  assertEq(events[0].data, '', 'data 为空');
}

// ── data 带空格前缀 ──

console.log('data 带空格');

{
  const events: SSEEvent[] = [];
  const parser = new SSEParser((e) => events.push(e));

  // SSE 规范：冒号后的第一个空格被去除
  parser.feed('data:  hello\n\n');

  assertEq(events.length, 1, '1 个事件');
  assertEq(events[0].data, ' hello', '保留第二个空格');
}

// ── reset ──

console.log('reset');

{
  const events: SSEEvent[] = [];
  const parser = new SSEParser((e) => events.push(e));

  parser.feed('event: partial\ndata: inc');
  parser.reset();
  parser.feed('event: fresh\ndata: new\n\n');

  assertEq(events.length, 1, 'reset 后只有新事件');
  assertEq(events[0].event, 'fresh', 'reset 后事件');
}

// ── 结果 ──

console.log(`\n结果: ${passed} passed, ${failed} failed`);
process.exit(failed > 0 ? 1 : 0);
