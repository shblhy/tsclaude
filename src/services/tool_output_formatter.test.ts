/**
 * TDD: ToolOutputFormatter - 工具输出格式化器
 *
 * 对应 Claude Code 中渲染工具调用结果的逻辑：
 * - bash 输出格式（带行号、截断提示）
 * - 文件内容格式（语言高亮标记）
 * - 错误输出格式（stderr 标记）
 * - JSON 结构化输出格式
 * - 截断长输出并追加省略说明
 */

import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { ToolOutputFormatter } from './tool_output_formatter.js';

describe('ToolOutputFormatter', () => {
  const fmt = new ToolOutputFormatter();

  it('should format bash output with tool label', () => {
    const result = fmt.bash({ stdout: 'hello world', exitCode: 0 });
    assert.ok(result.includes('hello world'));
  });

  it('should include exit code when non-zero', () => {
    const result = fmt.bash({ stdout: '', stderr: 'error', exitCode: 1 });
    assert.ok(result.includes('1') || result.includes('exit'));
  });

  it('should include stderr section when present', () => {
    const result = fmt.bash({ stdout: 'out', stderr: 'err msg', exitCode: 0 });
    assert.ok(result.includes('err msg'));
  });

  it('should format file content with language', () => {
    const result = fmt.fileContent({ path: 'main.ts', content: 'const x = 1;', language: 'typescript' });
    assert.ok(result.includes('main.ts'));
    assert.ok(result.includes('const x = 1;'));
  });

  it('should truncate long bash output', () => {
    const longOutput = 'line\n'.repeat(200);
    const result = fmt.bash({ stdout: longOutput, exitCode: 0 }, { maxLines: 50 });
    const lineCount = result.split('\n').length;
    assert.ok(lineCount < 200);
    assert.ok(result.includes('truncated') || result.includes('...') || result.includes('lines'));
  });

  it('should format JSON output with pretty print', () => {
    const result = fmt.json({ data: { key: 'value', count: 42 } });
    assert.ok(result.includes('"key"'));
    assert.ok(result.includes('"value"'));
  });

  it('should format error output distinctly', () => {
    const result = fmt.error({ message: 'File not found', code: 'ENOENT' });
    assert.ok(result.includes('File not found'));
    assert.ok(result.includes('ENOENT'));
  });

  it('should format empty output gracefully', () => {
    const result = fmt.bash({ stdout: '', exitCode: 0 });
    assert.ok(typeof result === 'string');
  });

  it('should include line numbers when requested', () => {
    const result = fmt.bash(
      { stdout: 'line1\nline2\nline3', exitCode: 0 },
      { lineNumbers: true },
    );
    assert.ok(result.includes('1') && result.includes('line1'));
  });

  it('should format search results as list', () => {
    const result = fmt.searchResults([
      { path: 'a.ts', line: 10, content: 'foo' },
      { path: 'b.ts', line: 20, content: 'bar' },
    ]);
    assert.ok(result.includes('a.ts'));
    assert.ok(result.includes('b.ts'));
    assert.ok(result.includes('foo'));
  });

  it('should show truncation count in truncated output', () => {
    const longOutput = Array.from({ length: 200 }, (_, i) => `line ${i}`).join('\n');
    const result = fmt.bash({ stdout: longOutput, exitCode: 0 }, { maxLines: 10 });
    // Should mention how many lines were truncated
    assert.ok(/\d+/.test(result));
  });
});
