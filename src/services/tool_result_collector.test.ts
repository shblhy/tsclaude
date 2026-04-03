/**
 * 测试：ToolResultCollector - 工具结果收集器
 */

import { describe, it, expect, beforeEach } from 'bun:test';
import { ToolResultCollector, type ToolResult } from './tool_result_collector';

describe('ToolResultCollector', () => {
  let collector: ToolResultCollector;

  beforeEach(() => {
    collector = new ToolResultCollector();
  });

  it('should collect tool result', () => {
    const result: ToolResult = {
      toolUseId: 'call_1',
      content: 'success',
      isError: false,
    };

    collector.add(result);
    expect(collector.get('call_1')).toEqual(result);
  });

  it('should return all results', () => {
    collector.add({ toolUseId: 'c1', content: 'r1', isError: false });
    collector.add({ toolUseId: 'c2', content: 'r2', isError: false });

    const all = collector.getAll();
    expect(all).toHaveLength(2);
  });

  it('should filter error results', () => {
    collector.add({ toolUseId: 'c1', content: 'ok', isError: false });
    collector.add({ toolUseId: 'c2', content: 'fail', isError: true });

    const errors = collector.getErrors();
    expect(errors).toHaveLength(1);
    expect(errors[0].toolUseId).toBe('c2');
  });

  it('should clear all results', () => {
    collector.add({ toolUseId: 'c1', content: 'test', isError: false });
    collector.clear();
    expect(collector.getAll()).toHaveLength(0);
  });

  it('should check if result exists', () => {
    collector.add({ toolUseId: 'c1', content: 'test', isError: false });
    expect(collector.has('c1')).toBe(true);
    expect(collector.has('c2')).toBe(false);
  });
});
