/**
 * ClaudeMdReporter 单元测试 (Feature 363)
 *
 * 测试 CLAUDE.md 加载报告器：token 估算、预览生成、格式化。
 */
import { describe, it, expect } from 'vitest';
import { ClaudeMdReporter, formatLoadReport } from './claudemd_reporter.js';

const sampleEntries = [
  { content: '# User Instructions\nBe helpful.', source: '/home/.claude/CLAUDE.md', type: 'user' as const },
  { content: '# Project Rules\nFollow conventions.', source: '/project/CLAUDE.md', type: 'project' as const },
  { content: '# Local Rules\nPrivate settings.', source: '/project/CLAUDE.local.md', type: 'local' as const },
];

describe('ClaudeMdReporter', () => {
  it('creates reporter from entries', () => {
    const reporter = new ClaudeMdReporter(sampleEntries);
    expect(reporter).toBeDefined();
  });

  it('returns report with all entries', () => {
    const reporter = new ClaudeMdReporter(sampleEntries);
    const report = reporter.getReport();
    expect(report.entries.length).toBe(3);
  });

  it('calculates tokens for each entry', () => {
    const reporter = new ClaudeMdReporter(sampleEntries);
    const report = reporter.getReport();
    for (const entry of report.entries) {
      expect(entry.tokens).toBeGreaterThan(0);
    }
  });

  it('sums total tokens', () => {
    const reporter = new ClaudeMdReporter(sampleEntries);
    const report = reporter.getReport();
    const sum = report.entries.reduce((acc, e) => acc + e.tokens, 0);
    expect(report.totalTokens).toBe(sum);
  });

  it('provides preview for each entry', () => {
    const reporter = new ClaudeMdReporter(sampleEntries);
    const report = reporter.getReport();
    for (const entry of report.entries) {
      expect(typeof entry.preview).toBe('string');
    }
  });

  it('preview is at most 80 chars', () => {
    const longContent = 'x'.repeat(200);
    const reporter = new ClaudeMdReporter([{ content: longContent, source: 'test.md', type: 'project' }]);
    const report = reporter.getReport();
    expect(report.entries[0].preview.length).toBeLessThanOrEqual(80);
  });

  it('preserves entry type', () => {
    const reporter = new ClaudeMdReporter(sampleEntries);
    const report = reporter.getReport();
    expect(report.entries[0].type).toBe('user');
    expect(report.entries[1].type).toBe('project');
    expect(report.entries[2].type).toBe('local');
  });

  it('handles empty entries array', () => {
    const reporter = new ClaudeMdReporter([]);
    const report = reporter.getReport();
    expect(report.entries.length).toBe(0);
    expect(report.totalTokens).toBe(0);
  });
});

describe('formatLoadReport', () => {
  it('formats report as readable string', () => {
    const reporter = new ClaudeMdReporter(sampleEntries);
    const report = reporter.getReport();
    const text = formatLoadReport(report);
    expect(typeof text).toBe('string');
    expect(text.length).toBeGreaterThan(0);
  });

  it('includes file count in header', () => {
    const reporter = new ClaudeMdReporter(sampleEntries);
    const report = reporter.getReport();
    const text = formatLoadReport(report);
    expect(text).toContain('3');
  });

  it('includes token count in header', () => {
    const reporter = new ClaudeMdReporter(sampleEntries);
    const report = reporter.getReport();
    const text = formatLoadReport(report);
    expect(text).toContain('tokens');
  });

  it('includes source paths', () => {
    const reporter = new ClaudeMdReporter(sampleEntries);
    const report = reporter.getReport();
    const text = formatLoadReport(report);
    expect(text).toContain('CLAUDE.md');
  });

  it('returns placeholder for empty report', () => {
    const reporter = new ClaudeMdReporter([]);
    const report = reporter.getReport();
    const text = formatLoadReport(report);
    expect(text.length).toBeGreaterThan(0);
  });
});
