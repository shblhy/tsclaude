import { describe, it } from 'node:test';
import * as assert from 'node:assert';
import { StreamingToolExecutor } from './streaming_tool_executor.js';

describe('StreamingToolExecutor', () => {
  it('should execute single tool', async () => {
    const executor = new StreamingToolExecutor();

    executor.registerTool('echo', async (input) => {
      return { result: input.message };
    });

    const result = await executor.execute('echo', { message: 'hello' });
    assert.deepStrictEqual(result, { result: 'hello' });
  });

  it('should execute tools in parallel', async () => {
    const executor = new StreamingToolExecutor();
    const results: string[] = [];

    executor.registerTool('task1', async () => {
      await new Promise(r => setTimeout(r, 50));
      results.push('task1');
      return 'done1';
    });

    executor.registerTool('task2', async () => {
      await new Promise(r => setTimeout(r, 30));
      results.push('task2');
      return 'done2';
    });

    const start = Date.now();
    await Promise.all([
      executor.execute('task1', {}),
      executor.execute('task2', {})
    ]);
    const elapsed = Date.now() - start;

    assert.ok(elapsed < 100); // 并行执行应该快于串行
    assert.strictEqual(results.length, 2);
  });

  it('should stream tool execution events', async () => {
    const executor = new StreamingToolExecutor();
    const events: string[] = [];

    executor.registerTool('test', async () => {
      return 'result';
    });

    executor.on('start', (tool) => events.push(`start:${tool}`));
    executor.on('complete', (tool) => events.push(`complete:${tool}`));

    await executor.execute('test', {});

    assert.ok(events.includes('start:test'));
    assert.ok(events.includes('complete:test'));
  });

  it('should handle tool errors', async () => {
    const executor = new StreamingToolExecutor();

    executor.registerTool('fail', async () => {
      throw new Error('Tool failed');
    });

    await assert.rejects(
      async () => executor.execute('fail', {}),
      { message: 'Tool failed' }
    );
  });

  it('should emit error events', async () => {
    const executor = new StreamingToolExecutor();
    let errorEvent: any = null;

    executor.registerTool('fail', async () => {
      throw new Error('Test error');
    });

    executor.on('error', (tool, error) => {
      errorEvent = { tool, error };
    });

    try {
      await executor.execute('fail', {});
    } catch {}

    assert.strictEqual(errorEvent?.tool, 'fail');
    assert.ok(errorEvent?.error.message.includes('Test error'));
  });

  it('should track execution metrics', async () => {
    const executor = new StreamingToolExecutor();

    executor.registerTool('test', async () => 'ok');

    await executor.execute('test', {});
    await executor.execute('test', {});

    const metrics = executor.getMetrics();
    assert.strictEqual(metrics.totalExecutions, 2);
    assert.ok(metrics.averageExecutionTime >= 0);
  });

  it('should throw for unregistered tool', async () => {
    const executor = new StreamingToolExecutor();

    await assert.rejects(
      async () => executor.execute('unknown', {}),
      { message: /not registered/ }
    );
  });
});
