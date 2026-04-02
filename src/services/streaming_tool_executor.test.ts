/**
 * StreamingToolExecutor 测试
 *
 * 核心场景：
 * 1. 并发安全工具可并行执行
 * 2. 非并发工具独占执行
 * 3. 结果按添加顺序返回
 * 4. 错误时中止兄弟进程
 *
 * 运行: npx tsx src/services/streaming_tool_executor.test.ts
 */
import { StreamingToolExecutor } from './streaming_tool_executor.js';
import type { Tool, ToolResult } from '../tools/base.js';

// Mock 工具：并发安全（模拟 Read）
class MockReadTool implements Tool {
  name = 'MockRead';
  description = 'Mock read tool';
  inputSchema = { type: 'object', properties: {} };

  constructor(private delay: number = 10) {}

  isConcurrencySafe() { return true; }
  isReadOnly() { return true; }

  async execute(input: any): Promise<ToolResult> {
    await new Promise(r => setTimeout(r, this.delay));
    return { content: `read:${input.path}`, isError: false };
  }
}

// Mock 工具：非并发安全（模拟 Bash）
class MockBashTool implements Tool {
  name = 'MockBash';
  description = 'Mock bash tool';
  inputSchema = { type: 'object', properties: {} };

  constructor(private delay: number = 10, private shouldError: boolean = false) {}

  isConcurrencySafe() { return false; }
  isReadOnly() { return false; }

  async execute(input: any): Promise<ToolResult> {
    await new Promise(r => setTimeout(r, this.delay));
    if (this.shouldError) {
      return { content: 'bash error', isError: true };
    }
    return { content: `bash:${input.command}`, isError: false };
  }
}

// 简单测试框架
async function test(name: string, fn: () => Promise<void>) {
  try {
    await fn();
    console.log(`✓ ${name}`);
  } catch (e: any) {
    console.error(`✗ ${name}`);
    console.error(`  ${e.message}`);
    process.exit(1);
  }
}

function assert(condition: boolean, message: string) {
  if (!condition) throw new Error(message);
}

// 运行测试
(async () => {
  const mockRegistry = new Map<string, Tool>();

  await test('应该并行执行多个并发安全工具', async () => {
    mockRegistry.clear();
    const tool1 = new MockReadTool(50);
    mockRegistry.set('MockRead', tool1);

    const executor = new StreamingToolExecutor(mockRegistry);

    const start = Date.now();

    // 添加两个并发安全工具
    executor.addTool({ id: 'tool1', name: 'MockRead', input: { path: 'a.txt' } });
    executor.addTool({ id: 'tool2', name: 'MockRead', input: { path: 'b.txt' } });

    const results = [];
    for await (const result of executor.getResults()) {
      results.push(result);
    }

    const elapsed = Date.now() - start;

    // 并行执行应该接近 50ms，而非 100ms
    assert(elapsed < 80, `并行执行时间应 <80ms，实际 ${elapsed}ms`);
    assert(results.length === 2, `应返回2个结果，实际 ${results.length}`);
    assert(results[0].content.includes('read:a.txt'), '第1个结果不正确');
    assert(results[1].content.includes('read:b.txt'), '第2个结果不正确');
  });

  await test('应该串行执行非并发安全工具', async () => {
    mockRegistry.clear();
    const tool = new MockBashTool(30);
    mockRegistry.set('MockBash', tool);

    const executor = new StreamingToolExecutor(mockRegistry);

    const start = Date.now();

    executor.addTool({ id: 'tool1', name: 'MockBash', input: { command: 'ls' } });
    executor.addTool({ id: 'tool2', name: 'MockBash', input: { command: 'pwd' } });

    const results = [];
    for await (const result of executor.getResults()) {
      results.push(result);
    }

    const elapsed = Date.now() - start;

    // 串行执行应该接近 60ms
    assert(elapsed >= 60, `串行执行时间应 >=60ms，实际 ${elapsed}ms`);
    assert(results.length === 2, `应返回2个结果，实际 ${results.length}`);
  });

  await test('应该按添加顺序返回结果', async () => {
    mockRegistry.clear();
    const slowTool = new MockReadTool(100);
    const fastTool = new MockReadTool(10);
    mockRegistry.set('Slow', slowTool);
    mockRegistry.set('Fast', fastTool);

    const executor = new StreamingToolExecutor(mockRegistry);

    // 先添加慢工具，再添加快工具
    executor.addTool({ id: 'slow', name: 'Slow', input: {} });
    executor.addTool({ id: 'fast', name: 'Fast', input: {} });

    const results = [];
    for await (const result of executor.getResults()) {
      results.push(result);
    }

    // 即使快工具先完成，也应该先返回慢工具的结果
    assert(results[0].toolUseId === 'slow', '第1个结果应该是 slow');
    assert(results[1].toolUseId === 'fast', '第2个结果应该是 fast');
  });

  await test('应该在工具错误时中止兄弟进程', async () => {
    mockRegistry.clear();
    const errorTool = new MockBashTool(10, true);
    mockRegistry.set('MockBash', errorTool);

    const executor = new StreamingToolExecutor(mockRegistry);

    executor.addTool({ id: 'error', name: 'MockBash', input: { command: 'bad' } });
    executor.addTool({ id: 'normal', name: 'MockBash', input: { command: 'good' } });

    const results = [];
    for await (const result of executor.getResults()) {
      results.push(result);
    }

    // 第一个工具错误，第二个应该被中止
    assert(results[0].isError === true, '第1个结果应该是错误');
    assert(results[1].content.includes('中止'), '第2个结果应该包含"中止"');
  });

  await test('应该处理不存在的工具', async () => {
    mockRegistry.clear();
    const executor = new StreamingToolExecutor(mockRegistry);

    executor.addTool({ id: 'unknown', name: 'NotExist', input: {} });

    const results = [];
    for await (const result of executor.getResults()) {
      results.push(result);
    }

    assert(results.length === 1, '应返回1个结果');
    assert(results[0].isError === true, '结果应该是错误');
    assert(results[0].content.includes('No such tool'), '应包含"No such tool"');
  });

  await test('应该支持混合并发和非并发工具', async () => {
    mockRegistry.clear();
    const readTool = new MockReadTool(30);
    const bashTool = new MockBashTool(30);
    mockRegistry.set('MockRead', readTool);
    mockRegistry.set('MockBash', bashTool);

    const executor = new StreamingToolExecutor(mockRegistry);

    // Read1, Read2（并发）, Bash（独占）, Read3（等待 Bash）
    executor.addTool({ id: 'r1', name: 'MockRead', input: { path: '1' } });
    executor.addTool({ id: 'r2', name: 'MockRead', input: { path: '2' } });
    executor.addTool({ id: 'b1', name: 'MockBash', input: { command: 'ls' } });
    executor.addTool({ id: 'r3', name: 'MockRead', input: { path: '3' } });

    const results = [];
    for await (const result of executor.getResults()) {
      results.push(result);
    }

    assert(results.length === 4, `应返回4个结果，实际 ${results.length}`);
    // 顺序应该保持
    assert(results[0].toolUseId === 'r1', '第1个应该是 r1');
    assert(results[1].toolUseId === 'r2', '第2个应该是 r2');
    assert(results[2].toolUseId === 'b1', '第3个应该是 b1');
    assert(results[3].toolUseId === 'r3', '第4个应该是 r3');
  });

  console.log('\n所有测试通过！');
})();
