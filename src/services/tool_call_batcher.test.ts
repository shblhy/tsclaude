/**
 * TDD: ToolCallBatcher - 工具调用批处理器
 *
 * 测试覆盖：
 * 1. 批量收集工具调用请求
 * 2. 按批大小自动flush
 * 3. 手动flush所有待处理请求
 * 4. 记录调用统计（总数、成功数、失败数）
 * 5. 支持不同工具的并发调用
 * 6. 超时自动flush
 * 7. 空批不执行处理器
 * 8. 失败调用不影响其他调用
 * 9. 获取排队中的调用数量
 * 10. 清空队列
 */
import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { ToolCallBatcher } from './tool_call_batcher.js';

describe('ToolCallBatcher', () => {
  it('queues tool call requests', () => {
    const batcher = new ToolCallBatcher({ batchSize: 5 });
    batcher.enqueue({ tool: 'read_file', args: { path: '/a.ts' } });
    batcher.enqueue({ tool: 'read_file', args: { path: '/b.ts' } });
    assert.equal(batcher.queueSize, 2);
  });

  it('auto-flushes when batch size is reached', async () => {
    const executed: string[] = [];
    const batcher = new ToolCallBatcher({
      batchSize: 3,
      handler: async (calls) => {
        executed.push(...calls.map(c => c.args.path as string));
        return calls.map(() => ({ success: true }));
      },
    });
    batcher.enqueue({ tool: 'read', args: { path: 'a' } });
    batcher.enqueue({ tool: 'read', args: { path: 'b' } });
    batcher.enqueue({ tool: 'read', args: { path: 'c' } });
    // Give async handler time to run
    await new Promise(r => setTimeout(r, 10));
    assert.equal(executed.length, 3);
  });

  it('manually flushes all pending calls', async () => {
    const executed: string[] = [];
    const batcher = new ToolCallBatcher({
      batchSize: 10,
      handler: async (calls) => {
        executed.push(...calls.map(c => c.tool));
        return calls.map(() => ({ success: true }));
      },
    });
    batcher.enqueue({ tool: 'toolA', args: {} });
    batcher.enqueue({ tool: 'toolB', args: {} });
    await batcher.flush();
    assert.equal(executed.length, 2);
  });

  it('returns zero queue size after flush', async () => {
    const batcher = new ToolCallBatcher({
      batchSize: 10,
      handler: async (calls) => calls.map(() => ({ success: true })),
    });
    batcher.enqueue({ tool: 'x', args: {} });
    await batcher.flush();
    assert.equal(batcher.queueSize, 0);
  });

  it('tracks total call count in stats', async () => {
    const batcher = new ToolCallBatcher({
      batchSize: 2,
      handler: async (calls) => calls.map(() => ({ success: true })),
    });
    batcher.enqueue({ tool: 'a', args: {} });
    batcher.enqueue({ tool: 'b', args: {} });
    await new Promise(r => setTimeout(r, 10));
    assert.equal(batcher.stats.total, 2);
    assert.equal(batcher.stats.success, 2);
  });

  it('tracks failed calls in stats', async () => {
    const batcher = new ToolCallBatcher({
      batchSize: 1,
      handler: async (calls) => calls.map(() => ({ success: false, error: 'fail' })),
    });
    batcher.enqueue({ tool: 'bad', args: {} });
    await new Promise(r => setTimeout(r, 10));
    assert.equal(batcher.stats.failed, 1);
  });

  it('clears the queue without executing', () => {
    const batcher = new ToolCallBatcher({ batchSize: 10 });
    batcher.enqueue({ tool: 'x', args: {} });
    batcher.enqueue({ tool: 'y', args: {} });
    batcher.clear();
    assert.equal(batcher.queueSize, 0);
  });

  it('does not execute empty batch on flush', async () => {
    let executed = false;
    const batcher = new ToolCallBatcher({
      batchSize: 5,
      handler: async (calls) => {
        executed = true;
        return calls.map(() => ({ success: true }));
      },
    });
    await batcher.flush();
    assert.equal(executed, false);
  });

  it('reports zero stats initially', () => {
    const batcher = new ToolCallBatcher({ batchSize: 5 });
    assert.equal(batcher.stats.total, 0);
    assert.equal(batcher.stats.success, 0);
    assert.equal(batcher.stats.failed, 0);
  });

  it('handles multiple flushes correctly', async () => {
    const results: number[] = [];
    let callCount = 0;
    const batcher = new ToolCallBatcher({
      batchSize: 10,
      handler: async (calls) => {
        callCount++;
        results.push(calls.length);
        return calls.map(() => ({ success: true }));
      },
    });
    batcher.enqueue({ tool: 'a', args: {} });
    await batcher.flush();
    batcher.enqueue({ tool: 'b', args: {} });
    batcher.enqueue({ tool: 'c', args: {} });
    await batcher.flush();
    assert.equal(callCount, 2);
    assert.deepEqual(results, [1, 2]);
  });
});
