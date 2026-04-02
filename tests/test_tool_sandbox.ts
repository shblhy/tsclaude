/**
 * 测试：ToolSandbox - 工具执行沙箱
 *
 * Cycle 41：超时控制、输出限制、错误容器化
 */

import { ToolSandbox, type SandboxOptions, type SandboxResult } from '../src/services/tool_sandbox.js';

let passed = 0;
let failed = 0;

function assert(condition: boolean, msg: string): void {
  if (condition) { passed++; } else { failed++; console.error(`  FAIL: ${msg}`); }
}

function assertEq<T>(actual: T, expected: T, msg: string): void {
  if (actual === expected) { passed++; } else { failed++; console.error(`  FAIL: ${msg} — got ${JSON.stringify(actual)}, expected ${JSON.stringify(expected)}`); }
}

// 异步测试包装
async function runTests() {

// ── 正常执行 ──

console.log('正常执行');

{
  const sandbox = new ToolSandbox();
  const result = await sandbox.execute(async () => {
    return { content: 'hello', isError: false };
  });

  assertEq(result.content, 'hello', '内容正确');
  assertEq(result.isError, false, '无错误');
  assertEq(result.timedOut, false, '未超时');
  assertEq(result.truncated, false, '未截断');
}

// ── 超时控制 ──

console.log('超时控制');

{
  const sandbox = new ToolSandbox({ timeoutMs: 50 });
  const result = await sandbox.execute(async () => {
    await new Promise(r => setTimeout(r, 200));
    return { content: 'should not reach', isError: false };
  });

  assertEq(result.timedOut, true, '标记超时');
  assertEq(result.isError, true, '超时视为错误');
  assert(result.content.includes('超时') || result.content.includes('timeout'), '内容提到超时');
}

// ── 输出大小限制 ──

console.log('输出大小限制');

{
  const sandbox = new ToolSandbox({ maxOutputChars: 100 });
  const result = await sandbox.execute(async () => {
    return { content: 'x'.repeat(500), isError: false };
  });

  assert(result.content.length <= 200, '输出被限制（含截断提示）');
  assertEq(result.truncated, true, '标记截断');
  assert(result.content.includes('截断') || result.content.includes('truncat'), '内容提到截断');
}

{
  const sandbox = new ToolSandbox({ maxOutputChars: 1000 });
  const result = await sandbox.execute(async () => {
    return { content: 'short output', isError: false };
  });

  assertEq(result.truncated, false, '短输出不截断');
  assertEq(result.content, 'short output', '内容不变');
}

// ── 错误捕获 ──

console.log('错误捕获');

{
  const sandbox = new ToolSandbox();
  const result = await sandbox.execute(async () => {
    throw new Error('something broke');
  });

  assertEq(result.isError, true, '错误被捕获');
  assert(result.content.includes('something broke'), '包含错误信息');
  assertEq(result.timedOut, false, '不是超时');
}

{
  // 非 Error 异常
  const sandbox = new ToolSandbox();
  const result = await sandbox.execute(async () => {
    throw 'string error';
  });

  assertEq(result.isError, true, '字符串异常被捕获');
  assert(result.content.includes('string error'), '包含异常内容');
}

// ── 同步函数 ──

console.log('同步函数');

{
  const sandbox = new ToolSandbox();
  const result = await sandbox.execute(() => {
    return { content: 'sync result', isError: false };
  });

  assertEq(result.content, 'sync result', '同步函数正常');
}

// ── 默认选项 ──

console.log('默认选项');

{
  const sandbox = new ToolSandbox();
  // 默认超时应该足够长，不影响正常操作
  const result = await sandbox.execute(async () => {
    return { content: 'ok', isError: false };
  });
  assertEq(result.isError, false, '默认选项正常工作');
}

// ── 执行时间记录 ──

console.log('执行时间记录');

{
  const sandbox = new ToolSandbox();
  const result = await sandbox.execute(async () => {
    await new Promise(r => setTimeout(r, 20));
    return { content: 'ok', isError: false };
  });

  assert(result.durationMs >= 10, '记录执行时间');
}

// ── 组合限制 ──

console.log('组合限制');

{
  const sandbox = new ToolSandbox({
    timeoutMs: 100,
    maxOutputChars: 50,
  });

  // 正常情况下
  const result = await sandbox.execute(async () => {
    return { content: 'a'.repeat(200), isError: false };
  });

  assertEq(result.truncated, true, '输出被截断');
  assertEq(result.timedOut, false, '未超时');
}

} // end runTests

runTests().then(() => {
  console.log(`\n结果: ${passed} passed, ${failed} failed`);
  process.exit(failed > 0 ? 1 : 0);
}).catch(e => {
  console.error('测试异常:', e);
  process.exit(1);
});
