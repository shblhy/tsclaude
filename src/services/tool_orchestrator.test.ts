/**
 * 测试：ToolOrchestrator - 工具编排器
 */

import { describe, it, expect, beforeEach } from 'bun:test';
import { ToolOrchestrator, type ToolCall } from './tool_orchestrator';

describe('ToolOrchestrator', () => {
  let orchestrator: ToolOrchestrator;

  beforeEach(() => {
    orchestrator = new ToolOrchestrator();
  });

  it('should register tool handler', () => {
    orchestrator.register('read', async () => ({ content: 'test' }));
    expect(orchestrator.hasHandler('read')).toBe(true);
  });

  it('should execute tool call', async () => {
    orchestrator.register('echo', async (input: any) => ({ output: input.text }));

    const call: ToolCall = {
      id: 'call_1',
      name: 'echo',
      input: { text: 'hello' },
    };

    const result = await orchestrator.execute(call);
    expect(result.output).toBe('hello');
  });

  it('should handle missing tool', async () => {
    const call: ToolCall = {
      id: 'call_2',
      name: 'unknown',
      input: {},
    };

    await expect(orchestrator.execute(call)).rejects.toThrow('Tool not found: unknown');
  });

  it('should execute multiple tools in sequence', async () => {
    orchestrator.register('add', async (input: any) => ({ result: input.a + input.b }));
    orchestrator.register('multiply', async (input: any) => ({ result: input.a * input.b }));

    const calls: ToolCall[] = [
      { id: 'c1', name: 'add', input: { a: 2, b: 3 } },
      { id: 'c2', name: 'multiply', input: { a: 4, b: 5 } },
    ];

    const results = await orchestrator.executeAll(calls);
    expect(results[0].result).toBe(5);
    expect(results[1].result).toBe(20);
  });
});
