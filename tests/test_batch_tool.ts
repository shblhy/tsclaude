/**
 * 测试：BatchTool - 并行工具执行
 *
 * BatchTool 允许 AI 在一次工具调用中并行执行多个子工具
 * 对应 Claude Code 的并行工具执行模式
 *
 * 运行方式：npx tsx tests/test_batch_tool.ts
 */
import { BatchTool } from '../src/tools/batch_tool.js';
import type { Tool, ToolResult } from '../src/tools/base.js';

let passed = 0;
let failed = 0;

function test(name: string, ok: boolean, detail?: string) {
  if (ok) { console.log(`  ok ${name}`); passed++; }
  else    { console.log(`  FAIL ${name}${detail ? ': ' + detail : ''}`); failed++; }
}

// ============================================================
// 辅助：创建 mock 工具
// ============================================================

function makeMockTool(opts: {
  name: string;
  result?: string;
  isError?: boolean;
  readOnly?: boolean;
  concurrencySafe?: boolean;
  delay?: number;
}): Tool {
  return {
    name: opts.name,
    description: `Mock tool: ${opts.name}`,
    inputSchema: { type: 'object', properties: {} },
    execute(input: Record<string, unknown>): ToolResult {
      return {
        content: opts.result ?? `${opts.name} result`,
        isError: opts.isError ?? false,
      };
    },
    isReadOnly() { return opts.readOnly ?? true; },
    isConcurrencySafe() { return opts.concurrencySafe ?? true; },
  };
}

function makeAsyncMockTool(opts: {
  name: string;
  result?: string;
  isError?: boolean;
  delay?: number;
}): Tool & { executeAsync(input: Record<string, unknown>): Promise<ToolResult> } {
  const tool = makeMockTool(opts) as any;
  tool.executeAsync = async (input: Record<string, unknown>): Promise<ToolResult> => {
    if (opts.delay) {
      await new Promise(r => setTimeout(r, opts.delay));
    }
    return {
      content: opts.result ?? `${opts.name} async result`,
      isError: opts.isError ?? false,
    };
  };
  return tool;
}

// 工具查找函数
function makeToolLookup(tools: Tool[]): (name: string) => Tool | undefined {
  const map = new Map(tools.map(t => [t.name, t]));
  return (name: string) => map.get(name);
}

// ============================================================
// BatchTool 基础属性
// ============================================================
{
  const batchTool = new BatchTool(makeToolLookup([]));
  test('name 是 Batch', batchTool.name === 'Batch');
  test('是只读', batchTool.isReadOnly() === true);
  test('是并发安全', batchTool.isConcurrencySafe() === true);
  test('有 description', batchTool.description.length > 0);
  test('有 inputSchema', typeof batchTool.inputSchema === 'object');
}

// ============================================================
// BatchTool inputSchema 结构
// ============================================================
{
  const batchTool = new BatchTool(makeToolLookup([]));
  const schema = batchTool.inputSchema as any;
  test('schema type=object', schema.type === 'object');
  test('schema 有 invocations', 'invocations' in schema.properties);
  test('invocations 是 array', schema.properties.invocations.type === 'array');
  test('invocations 必填', schema.required?.includes('invocations'));
}

// ============================================================
// 执行单个子工具
// ============================================================
{
  const readTool = makeMockTool({ name: 'Read', result: 'file content' });
  const batchTool = new BatchTool(makeToolLookup([readTool]));

  const result = batchTool.execute({
    invocations: [
      { tool_name: 'Read', input: { file_path: '/test.txt' } },
    ],
  });

  test('单工具不报错', !result.isError);
  test('单工具结果包含工具名', result.content.includes('Read'));
  test('单工具结果包含内容', result.content.includes('file content'));
}

// ============================================================
// 执行多个子工具
// ============================================================
{
  const readTool = makeMockTool({ name: 'Read', result: 'content A' });
  const globTool = makeMockTool({ name: 'Glob', result: 'file1.ts\nfile2.ts' });
  const batchTool = new BatchTool(makeToolLookup([readTool, globTool]));

  const result = batchTool.execute({
    invocations: [
      { tool_name: 'Read', input: { file_path: '/a.txt' } },
      { tool_name: 'Glob', input: { pattern: '*.ts' } },
    ],
  });

  test('多工具不报错', !result.isError);
  test('多工具结果包含 Read', result.content.includes('content A'));
  test('多工具结果包含 Glob', result.content.includes('file1.ts'));
}

// ============================================================
// 工具不存在时的错误处理
// ============================================================
{
  const batchTool = new BatchTool(makeToolLookup([]));

  const result = batchTool.execute({
    invocations: [
      { tool_name: 'NonExistent', input: {} },
    ],
  });

  test('不存在工具报错', result.content.includes('NonExistent'));
  test('不存在工具标记错误', result.content.includes('不存在') || result.content.includes('not found'));
}

// ============================================================
// 部分工具失败不影响其他
// ============================================================
{
  const okTool = makeMockTool({ name: 'Read', result: 'ok content' });
  const failTool = makeMockTool({ name: 'Fail', result: 'error msg', isError: true });
  const batchTool = new BatchTool(makeToolLookup([okTool, failTool]));

  const result = batchTool.execute({
    invocations: [
      { tool_name: 'Read', input: {} },
      { tool_name: 'Fail', input: {} },
    ],
  });

  test('部分失败不阻断', !result.isError);
  test('包含成功结果', result.content.includes('ok content'));
  test('包含失败结果', result.content.includes('error msg'));
  test('失败有标记', result.content.includes('ERROR') || result.content.includes('error'));
}

// ============================================================
// 空 invocations
// ============================================================
{
  const batchTool = new BatchTool(makeToolLookup([]));

  const result = batchTool.execute({ invocations: [] });
  test('空调用不报错', !result.isError);
  test('空调用有结果', result.content.length > 0);
}

// ============================================================
// invocations 不是数组
// ============================================================
{
  const batchTool = new BatchTool(makeToolLookup([]));

  const result = batchTool.execute({ invocations: 'bad' as any });
  test('非数组报错', result.isError);
}

// ============================================================
// invocations 缺少 tool_name
// ============================================================
{
  const batchTool = new BatchTool(makeToolLookup([]));

  const result = batchTool.execute({
    invocations: [{ input: {} }] as any,
  });

  test('缺 tool_name 有错误标记', result.content.includes('tool_name'));
}

// ============================================================
// 异步工具执行 (executeAsync)
// ============================================================
{
  const asyncTool = makeAsyncMockTool({ name: 'AsyncRead', result: 'async data', delay: 10 });
  const batchTool = new BatchTool(makeToolLookup([asyncTool]));

  // BatchTool.execute 是同步的，但内部可检测 executeAsync 并包装
  // 由于 execute 是同步接口，异步工具需要 executeAsync 方法
  // BatchTool 的 executeAsync 会并行执行
  const hasAsync = typeof (batchTool as any).executeAsync === 'function';
  test('BatchTool 有 executeAsync', hasAsync);

  if (hasAsync) {
    (async () => {
      const result = await (batchTool as any).executeAsync({
        invocations: [
          { tool_name: 'AsyncRead', input: {} },
        ],
      });
      test('异步单工具不报错', !result.isError);
      test('异步单工具结果', result.content.includes('async data'));
    })();
  }
}

// ============================================================
// 异步并行多工具
// ============================================================
{
  const tool1 = makeAsyncMockTool({ name: 'Slow1', result: 'result1', delay: 50 });
  const tool2 = makeAsyncMockTool({ name: 'Slow2', result: 'result2', delay: 50 });
  const batchTool = new BatchTool(makeToolLookup([tool1, tool2]));

  if (typeof (batchTool as any).executeAsync === 'function') {
    const start = Date.now();
    (async () => {
      const result = await (batchTool as any).executeAsync({
        invocations: [
          { tool_name: 'Slow1', input: {} },
          { tool_name: 'Slow2', input: {} },
        ],
      });
      const elapsed = Date.now() - start;
      test('并行比串行快', elapsed < 90, `elapsed=${elapsed}ms`);
      test('并行结果1', result.content.includes('result1'));
      test('并行结果2', result.content.includes('result2'));
    })();
  }
}

// ============================================================
// 结果格式：每个子工具结果有明确分隔
// ============================================================
{
  const tool1 = makeMockTool({ name: 'Read', result: 'content1' });
  const tool2 = makeMockTool({ name: 'Glob', result: 'content2' });
  const batchTool = new BatchTool(makeToolLookup([tool1, tool2]));

  const result = batchTool.execute({
    invocations: [
      { tool_name: 'Read', input: { file_path: '/a' } },
      { tool_name: 'Glob', input: { pattern: '*' } },
    ],
  });

  // 结果应有 [1/2] [2/2] 或类似的索引标记
  test('结果有索引标记', result.content.includes('[1/') || result.content.includes('#1') || result.content.includes('invocation 1'));
}

// ============================================================
// 不允许嵌套 BatchTool
// ============================================================
{
  const batchTool = new BatchTool(makeToolLookup([]));

  const result = batchTool.execute({
    invocations: [
      { tool_name: 'Batch', input: { invocations: [] } },
    ],
  });

  test('嵌套 Batch 被拒绝', result.content.includes('Batch') &&
    (result.content.includes('不允许') || result.content.includes('nested') || result.content.includes('递归')));
}

// ============================================================
// 工具调用记录：返回各子工具执行状态
// ============================================================
{
  const readTool = makeMockTool({ name: 'Read', result: 'data' });
  const batchTool = new BatchTool(makeToolLookup([readTool]));

  const result = batchTool.execute({
    invocations: [
      { tool_name: 'Read', input: { file_path: '/test' } },
    ],
  });

  // 结果中应包含工具名
  test('结果格式含工具名', result.content.includes('Read'));
}

// ============================================================
// 使用 setTimeout 等待异步测试完成
// ============================================================
setTimeout(() => {
  console.log(`\nBatchTool tests: ${passed} passed, ${failed} failed`);
  if (failed > 0) process.exit(1);
}, 300);
