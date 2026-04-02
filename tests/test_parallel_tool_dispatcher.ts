/**
 * 并行工具调度器测试
 * 测试可并发工具的并行执行，以及非并发工具的串行执行
 *
 * 运行方式：npx tsx tests/test_parallel_tool_dispatcher.ts
 */
import {
  ParallelToolDispatcher,
  type ToolInvocation,
  type DispatchResult,
} from '../src/services/parallel_tool_dispatcher.js';

let passed = 0;
let failed = 0;

function assert(label: string, ok: boolean, detail?: string) {
  if (ok) { console.log(`  ok ${label}`); passed++; }
  else    { console.log(`  FAIL ${label}${detail ? ': ' + detail : ''}`); failed++; }
}

function sleep(ms: number): Promise<void> {
  return new Promise(r => setTimeout(r, ms));
}

// 创建模拟工具调用
function makeInvocation(
  id: string,
  name: string,
  concurrent: boolean,
  delayMs = 0,
): ToolInvocation {
  return {
    id,
    toolName: name,
    input: {},
    isConcurrencySafe: concurrent,
    execute: async () => {
      if (delayMs > 0) await sleep(delayMs);
      return { content: `result:${id}`, isError: false };
    },
  };
}

async function runTests() {

// 测试 1：单个工具调用正常执行
{
  const dispatcher = new ParallelToolDispatcher();
  const invocations = [makeInvocation('t1', 'Read', true)];

  const results = await dispatcher.dispatch(invocations);

  assert('单工具-有结果', results.length === 1, `数量: ${results.length}`);
  assert('单工具-id正确', results[0]?.id === 't1', `id: ${results[0]?.id}`);
  assert('单工具-内容正确', results[0]?.result.content === 'result:t1', `content: ${results[0]?.result.content}`);
}

// 测试 2：多个并发安全工具并行执行（总时间接近单个最慢工具）
{
  const dispatcher = new ParallelToolDispatcher();
  const invocations = [
    makeInvocation('a', 'Read', true, 30),
    makeInvocation('b', 'Glob', true, 30),
    makeInvocation('c', 'Grep', true, 30),
  ];

  const start = Date.now();
  const results = await dispatcher.dispatch(invocations);
  const elapsed = Date.now() - start;

  assert('并行-3个结果', results.length === 3, `数量: ${results.length}`);
  // 并行执行应在 ~50ms 内完成（不是串行的 90ms）
  assert('并行-时间压缩', elapsed < 80, `耗时: ${elapsed}ms`);
}

// 测试 3：非并发安全工具串行执行
{
  const dispatcher = new ParallelToolDispatcher();
  const executionOrder: string[] = [];

  const invocations: ToolInvocation[] = [
    {
      id: 'x1', toolName: 'Bash', input: {},
      isConcurrencySafe: false,
      execute: async () => {
        await sleep(20);
        executionOrder.push('x1');
        return { content: 'r1', isError: false };
      },
    },
    {
      id: 'x2', toolName: 'Bash', input: {},
      isConcurrencySafe: false,
      execute: async () => {
        executionOrder.push('x2');
        return { content: 'r2', isError: false };
      },
    },
  ];

  await dispatcher.dispatch(invocations);
  assert('串行-顺序正确', executionOrder[0] === 'x1' && executionOrder[1] === 'x2',
    `顺序: ${executionOrder}`);
}

// 测试 4：混合调用（并发 + 非并发），非并发阻止其他调用
{
  const dispatcher = new ParallelToolDispatcher();
  const invocations = [
    makeInvocation('m1', 'Read', true, 10),
    makeInvocation('m2', 'Bash', false, 10),  // 不可并发
  ];
  const results = await dispatcher.dispatch(invocations);
  assert('混合-所有结果', results.length === 2, `数量: ${results.length}`);
}

// 测试 5：工具执行错误时捕获并继续
{
  const dispatcher = new ParallelToolDispatcher();
  const invocations: ToolInvocation[] = [
    {
      id: 'ok', toolName: 'Read', input: {},
      isConcurrencySafe: true,
      execute: async () => ({ content: 'ok_result', isError: false }),
    },
    {
      id: 'err', toolName: 'Bash', input: {},
      isConcurrencySafe: true,
      execute: async () => { throw new Error('执行失败'); },
    },
  ];

  const results = await dispatcher.dispatch(invocations);
  assert('错误捕获-有2个结果', results.length === 2, `数量: ${results.length}`);
  const errResult = results.find(r => r.id === 'err');
  assert('错误捕获-错误结果标记', errResult?.result.isError === true, `isError: ${errResult?.result.isError}`);
}

// 测试 6：空调用列表返回空结果
{
  const dispatcher = new ParallelToolDispatcher();
  const results = await dispatcher.dispatch([]);
  assert('空调用-空结果', results.length === 0, `数量: ${results.length}`);
}

// 测试 7：结果保留原始调用顺序
{
  const dispatcher = new ParallelToolDispatcher();
  const invocations = [
    makeInvocation('first', 'Read', true, 20),  // 慢
    makeInvocation('second', 'Glob', true, 0),   // 快
  ];
  const results = await dispatcher.dispatch(invocations);
  assert('结果顺序-first在前', results[0]?.id === 'first', `顺序: ${results.map(r => r.id)}`);
  assert('结果顺序-second在后', results[1]?.id === 'second', `顺序: ${results.map(r => r.id)}`);
}

// 测试 8：getStats 返回调度统计
{
  const dispatcher = new ParallelToolDispatcher();
  await dispatcher.dispatch([
    makeInvocation('s1', 'Read', true),
    makeInvocation('s2', 'Glob', true),
    makeInvocation('s3', 'Bash', false),
  ]);
  const stats = dispatcher.getStats();
  assert('统计-总调用数', stats.totalInvocations === 3, `total: ${stats.totalInvocations}`);
  assert('统计-并行组数>=1', stats.parallelGroups >= 1, `groups: ${stats.parallelGroups}`);
}

console.log(`\n结果: ${passed} 通过, ${failed} 失败`);
process.exit(failed > 0 ? 1 : 0);
}

runTests();
