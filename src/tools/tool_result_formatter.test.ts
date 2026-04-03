/**
 * ToolResultFormatter 测试
 *
 * 测试工具结果格式化器
 */

import { ToolResultFormatter } from './tool_result_formatter';

describe('ToolResultFormatter', () => {
  it('should create formatter', () => {
    const formatter = new ToolResultFormatter();
    expect(formatter).toBeDefined();
  });

  it('should format success result', () => {
    const formatter = new ToolResultFormatter();
    const result = formatter.format({
      toolId: 'tool_123',
      success: true,
      output: 'File content',
    });

    expect(result).toContain('tool_123');
    expect(result).toContain('File content');
  });

  it('should format error result', () => {
    const formatter = new ToolResultFormatter();
    const result = formatter.format({
      toolId: 'tool_123',
      success: false,
      error: 'File not found',
    });

    expect(result).toContain('tool_123');
    expect(result).toContain('File not found');
  });

  it('should format with metadata', () => {
    const formatter = new ToolResultFormatter();
    const result = formatter.format({
      toolId: 'tool_123',
      success: true,
      output: 'Data',
      metadata: { duration: 100 },
    });

    expect(result).toContain('tool_123');
    expect(result).toContain('Data');
  });

  it('should truncate long output', () => {
    const formatter = new ToolResultFormatter({ maxLength: 10 });
    const result = formatter.format({
      toolId: 'tool_123',
      success: true,
      output: 'This is a very long output that should be truncated',
    });

    expect(result.length).toBeLessThan(100);
  });

  it('should format multiple results', () => {
    const formatter = new ToolResultFormatter();
    const results = formatter.formatBatch([
      { toolId: 'tool_1', success: true, output: 'Result 1' },
      { toolId: 'tool_2', success: true, output: 'Result 2' },
    ]);

    expect(results).toContain('tool_1');
    expect(results).toContain('tool_2');
  });
});
