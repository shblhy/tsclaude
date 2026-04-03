/**
 * TDD: ToolResultFormatter 测试
 *
 * 覆盖：
 * - format 空输出返回 (no output)
 * - format 正常输出保持原样
 * - format maxLength 截断长输出并附加说明
 * - format prettyJson 美化 JSON 输出
 * - format prettyJson 非 JSON 内容保持原样
 * - formatError 包含工具名和错误信息
 * - formatError 包含 exitCode 当提供时
 * - formatError 无 exitCode 时不包含 exit code 行
 * - formatSummary 包含工具名和目标
 * - formatSummary 包含耗时（毫秒格式）
 * - formatSummary 包含耗时（秒格式）
 * - formatSummary 包含耗时（分钟格式）
 * - formatDuration 各时间段格式化
 * - formatBytes 各字节量格式化
 */
import { describe, it, expect } from 'vitest';
import { ToolResultFormatter } from './tool_result_formatter';

describe('ToolResultFormatter.format', () => {
  it('returns (no output) for empty string', () => {
    expect(ToolResultFormatter.format('Bash', '')).toBe('(no output)');
  });

  it('returns normal output unchanged', () => {
    const output = 'hello world';
    expect(ToolResultFormatter.format('Bash', output)).toBe(output);
  });

  it('truncates output exceeding maxLength', () => {
    const long = 'a'.repeat(200);
    const result = ToolResultFormatter.format('Bash', long, { maxLength: 100 });
    expect(result.length).toBeGreaterThan(100);
    expect(result).toContain('[output truncated:');
    expect(result).toContain('100 more characters');
  });

  it('does not truncate when within maxLength', () => {
    const output = 'short output';
    const result = ToolResultFormatter.format('Bash', output, { maxLength: 1000 });
    expect(result).toBe(output);
  });

  it('pretty-prints valid JSON when prettyJson=true', () => {
    const json = '{"key":"value","num":42}';
    const result = ToolResultFormatter.format('Read', json, { prettyJson: true });
    expect(result).toContain('\n');
    expect(result).toContain('"key"');
    expect(result).toContain('"value"');
  });

  it('keeps non-JSON unchanged when prettyJson=true', () => {
    const text = 'just plain text, not json';
    const result = ToolResultFormatter.format('Bash', text, { prettyJson: true });
    expect(result).toBe(text);
  });
});

describe('ToolResultFormatter.formatError', () => {
  it('includes tool name in error output', () => {
    const result = ToolResultFormatter.formatError('Bash', 'command not found');
    expect(result).toContain('Bash');
  });

  it('includes error message', () => {
    const result = ToolResultFormatter.formatError('Bash', 'command not found');
    expect(result).toContain('command not found');
  });

  it('includes exit code when provided', () => {
    const result = ToolResultFormatter.formatError('Bash', 'failed', 127);
    expect(result).toContain('127');
  });

  it('does not include exit code when not provided', () => {
    const result = ToolResultFormatter.formatError('Bash', 'failed');
    expect(result).not.toContain('Exit code');
  });
});

describe('ToolResultFormatter.formatSummary', () => {
  it('includes tool name and target', () => {
    const result = ToolResultFormatter.formatSummary('Read', '/project/src/main.ts');
    expect(result).toContain('Read');
    expect(result).toContain('/project/src/main.ts');
  });

  it('includes duration when provided', () => {
    const result = ToolResultFormatter.formatSummary('Bash', 'ls', 250);
    expect(result).toContain('250ms');
  });

  it('does not include duration when not provided', () => {
    const result = ToolResultFormatter.formatSummary('Read', '/foo.ts');
    expect(result).not.toContain('ms');
    expect(result).not.toContain('(');
  });
});

describe('ToolResultFormatter.formatDuration', () => {
  it('formats sub-second as ms', () => {
    expect(ToolResultFormatter.formatDuration(250)).toBe('250ms');
    expect(ToolResultFormatter.formatDuration(999)).toBe('999ms');
  });

  it('formats seconds without decimal when whole number', () => {
    expect(ToolResultFormatter.formatDuration(2000)).toBe('2s');
  });

  it('formats seconds with decimal when fractional', () => {
    expect(ToolResultFormatter.formatDuration(1500)).toBe('1.5s');
  });

  it('formats minutes with seconds', () => {
    expect(ToolResultFormatter.formatDuration(65000)).toBe('1m 5s');
  });

  it('formats 2 minutes exactly', () => {
    expect(ToolResultFormatter.formatDuration(120000)).toBe('2m 0s');
  });
});

describe('ToolResultFormatter.formatBytes', () => {
  it('formats 0 bytes', () => {
    expect(ToolResultFormatter.formatBytes(0)).toBe('0 B');
  });

  it('formats bytes', () => {
    expect(ToolResultFormatter.formatBytes(512)).toBe('512 B');
  });

  it('formats kilobytes', () => {
    expect(ToolResultFormatter.formatBytes(1024)).toBe('1.00 KB');
    expect(ToolResultFormatter.formatBytes(2048)).toBe('2.00 KB');
  });

  it('formats megabytes', () => {
    expect(ToolResultFormatter.formatBytes(1024 * 1024)).toBe('1.00 MB');
  });

  it('formats gigabytes', () => {
    expect(ToolResultFormatter.formatBytes(1024 * 1024 * 1024)).toBe('1.00 GB');
  });
});
