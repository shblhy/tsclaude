/**
 * TDD: CompactSummaryRenderer - 压缩摘要渲染器
 * 对应 Claude Code 的 CompactSummary.tsx
 */
import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { CompactSummaryRenderer } from './compact_summary_renderer.js';

describe('CompactSummaryRenderer', () => {
  it('renders tool call summary line', () => {
    const r = new CompactSummaryRenderer();
    const line = r.renderToolLine('Bash', { command: 'ls -la' }, false);
    assert.ok(line.includes('Bash'));
    assert.ok(line.includes('ls -la'));
  });

  it('renders tool error with error indicator', () => {
    const r = new CompactSummaryRenderer();
    const line = r.renderToolLine('Bash', { command: 'bad_cmd' }, true);
    assert.ok(line.includes('error') || line.includes('✗') || line.includes('failed') || line.includes('❌'));
  });

  it('truncates long command to maxWidth', () => {
    const r = new CompactSummaryRenderer({ maxWidth: 40 });
    const longCmd = 'a'.repeat(200);
    const line = r.renderToolLine('Bash', { command: longCmd }, false);
    assert.ok(line.length <= 60); // some slack for prefix
  });

  it('renders token usage summary', () => {
    const r = new CompactSummaryRenderer();
    const summary = r.renderTokenSummary({
      inputTokens: 1000,
      outputTokens: 500,
      cacheReadTokens: 800,
    });
    assert.ok(summary.includes('1000') || summary.includes('1,000'));
    assert.ok(summary.includes('500'));
  });

  it('renders cost summary in USD', () => {
    const r = new CompactSummaryRenderer();
    const line = r.renderCostSummary(0.0035);
    assert.ok(line.includes('$') || line.includes('0.00'));
  });

  it('renders compact session summary', () => {
    const r = new CompactSummaryRenderer();
    const summary = r.renderSessionSummary({
      toolCalls: 5,
      userTurns: 3,
      totalTokens: 12000,
      costUsd: 0.05,
    });
    assert.ok(summary.includes('5'));
    assert.ok(summary.includes('3'));
  });

  it('renderToolLine with Write shows file path', () => {
    const r = new CompactSummaryRenderer();
    const line = r.renderToolLine('Write', { file_path: '/tmp/test.ts', content: 'x'.repeat(500) }, false);
    assert.ok(line.includes('/tmp/test.ts'));
    assert.ok(!line.includes('x'.repeat(500)));
  });

  it('renderToolLine with Read shows file path', () => {
    const r = new CompactSummaryRenderer();
    const line = r.renderToolLine('Read', { file_path: 'src/main.ts' }, false);
    assert.ok(line.includes('src/main.ts'));
  });

  it('renders multiple tools as bullet list', () => {
    const r = new CompactSummaryRenderer();
    const tools = [
      { name: 'Bash', input: { command: 'ls' }, isError: false },
      { name: 'Read', input: { file_path: 'README.md' }, isError: false },
    ];
    const output = r.renderToolList(tools);
    assert.ok(output.includes('Bash'));
    assert.ok(output.includes('Read'));
  });
});
