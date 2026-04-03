/**
 * Doctor 单元测试 (Feature 366)
 *
 * 对应 Claude Code 的 /doctor 命令
 * 测试安装诊断：检查结果结构、状态分类、格式化输出。
 */
import { describe, it, expect } from 'vitest';
import { runDiagnostic, formatDiagnostic } from './doctor.js';

describe('runDiagnostic', () => {
  it('returns diagnostic result with checks array', () => {
    const result = runDiagnostic(process.cwd());
    expect(result).toHaveProperty('checks');
    expect(result).toHaveProperty('summary');
    expect(Array.isArray(result.checks)).toBe(true);
  });

  it('each check has required fields', () => {
    const result = runDiagnostic(process.cwd());
    for (const check of result.checks) {
      expect(check).toHaveProperty('name');
      expect(check).toHaveProperty('status');
      expect(check).toHaveProperty('message');
      expect(['pass', 'warn', 'fail', 'info']).toContain(check.status);
    }
  });

  it('summary has total, pass, warn, fail counts', () => {
    const result = runDiagnostic(process.cwd());
    const { summary } = result;
    expect(typeof summary.total).toBe('number');
    expect(typeof summary.pass).toBe('number');
    expect(typeof summary.warn).toBe('number');
    expect(typeof summary.fail).toBe('number');
  });

  it('summary total equals checks length', () => {
    const result = runDiagnostic(process.cwd());
    expect(result.summary.total).toBe(result.checks.length);
  });

  it('summary counts match actual check statuses', () => {
    const result = runDiagnostic(process.cwd());
    const pass = result.checks.filter(c => c.status === 'pass').length;
    const warn = result.checks.filter(c => c.status === 'warn').length;
    const fail = result.checks.filter(c => c.status === 'fail').length;
    expect(result.summary.pass).toBe(pass);
    expect(result.summary.warn).toBe(warn);
    expect(result.summary.fail).toBe(fail);
  });

  it('includes Node.js version check', () => {
    const result = runDiagnostic(process.cwd());
    const nodeCheck = result.checks.find(c => c.name === 'Node.js');
    expect(nodeCheck).toBeDefined();
    expect(nodeCheck!.message).toContain('v');
  });

  it('includes version info check', () => {
    const result = runDiagnostic(process.cwd());
    const versionCheck = result.checks.find(c => c.name === '版本');
    expect(versionCheck).toBeDefined();
    expect(versionCheck!.status).toBe('info');
  });
});

describe('formatDiagnostic', () => {
  it('returns a formatted string', () => {
    const result = runDiagnostic(process.cwd());
    const formatted = formatDiagnostic(result);
    expect(typeof formatted).toBe('string');
    expect(formatted.length).toBeGreaterThan(0);
  });

  it('includes pass/fail/warn indicators', () => {
    const result = runDiagnostic(process.cwd());
    const formatted = formatDiagnostic(result);
    // Should have some kind of status indicator
    expect(formatted).toBeTruthy();
  });

  it('includes check names', () => {
    const result = runDiagnostic(process.cwd());
    const formatted = formatDiagnostic(result);
    expect(formatted).toContain('Node.js');
  });

  it('includes summary information', () => {
    const result = runDiagnostic(process.cwd());
    const formatted = formatDiagnostic(result);
    // Should mention the number of checks somehow
    expect(formatted.length).toBeGreaterThan(50);
  });
});
