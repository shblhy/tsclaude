/**
 * BugReport 单元测试 (Feature 361)
 *
 * 对应 Claude Code 的 src/components/Feedback.tsx
 * 测试敏感信息脱敏、报告格式化、GitHub URL 构建。
 */
import { describe, it, expect } from 'vitest';
import {
  redactSensitiveInfo,
  collectBugReportInfo,
  formatBugReport,
  buildGitHubIssueUrl,
} from './bug_report.js';

describe('redactSensitiveInfo', () => {
  it('redacts Anthropic API keys', () => {
    const text = 'key: sk-ant-api03-abcdefghij1234567890';
    const result = redactSensitiveInfo(text);
    expect(result).not.toContain('sk-ant');
    expect(result).toContain('[REDACTED_API_KEY]');
  });

  it('redacts AWS AKIA keys', () => {
    const text = 'aws_key=AKIAIOSFODNN7EXAMPLE';
    const result = redactSensitiveInfo(text);
    expect(result).not.toContain('AKIA');
    expect(result).toContain('[REDACTED_AWS_KEY]');
  });

  it('redacts GCP keys', () => {
    const text = 'api_key: AIzaSyAbCdEfGhIjKlMnOpQrStUvWxYz1234567';
    const result = redactSensitiveInfo(text);
    expect(result).not.toContain('AIzaSy');
    expect(result).toContain('[REDACTED_GCP_KEY]');
  });

  it('redacts x-api-key headers', () => {
    const text = '"x-api-key": "mySecretKey123"';
    const result = redactSensitiveInfo(text);
    expect(result).not.toContain('mySecretKey123');
    expect(result).toContain('[REDACTED_API_KEY]');
  });

  it('leaves non-sensitive text unchanged', () => {
    const text = 'Hello, world! No secrets here.';
    expect(redactSensitiveInfo(text)).toBe(text);
  });

  it('handles empty string', () => {
    expect(redactSensitiveInfo('')).toBe('');
  });
});

describe('collectBugReportInfo', () => {
  it('collects basic system info', () => {
    const info = collectBugReportInfo({
      cwd: process.cwd(),
      model: 'claude-3-opus',
      messageCount: 5,
      version: '1.0.0',
    });

    expect(info.platform).toBeTruthy();
    expect(info.arch).toBeTruthy();
    expect(info.nodeVersion).toMatch(/^v\d+/);
    expect(info.model).toBe('claude-3-opus');
    expect(info.messageCount).toBe(5);
    expect(info.version).toBe('1.0.0');
    expect(info.datetime).toBeTruthy();
  });

  it('uses unknown version when not provided', () => {
    const info = collectBugReportInfo({
      cwd: process.cwd(),
      model: 'claude-3',
      messageCount: 0,
    });
    expect(info.version).toBe('unknown');
  });
});

describe('formatBugReport', () => {
  const sampleInfo = {
    platform: 'darwin 23.0.0',
    arch: 'arm64',
    nodeVersion: 'v20.0.0',
    model: 'claude-3-opus',
    messageCount: 10,
    version: '1.2.3',
    cwd: '/home/user/project',
    datetime: '2024-01-01T00:00:00.000Z',
    shell: '/bin/zsh',
    gitBranch: 'main',
    gitRepo: true,
  };

  it('includes system info in table format', () => {
    const report = formatBugReport(sampleInfo);
    expect(report).toContain('darwin 23.0.0');
    expect(report).toContain('arm64');
    expect(report).toContain('v20.0.0');
    expect(report).toContain('claude-3-opus');
    expect(report).toContain('1.2.3');
  });

  it('includes description when provided', () => {
    const report = formatBugReport(sampleInfo, 'Something broke');
    expect(report).toContain('Something broke');
    expect(report).toContain('问题描述');
  });

  it('includes git branch when available', () => {
    const report = formatBugReport(sampleInfo);
    expect(report).toContain('main');
  });

  it('works without description', () => {
    const report = formatBugReport(sampleInfo);
    expect(report).not.toContain('问题描述');
  });
});

describe('buildGitHubIssueUrl', () => {
  it('builds valid GitHub issue URL', () => {
    const url = buildGitHubIssueUrl('Bug: something broken', 'Details here');
    expect(url).toContain('github.com/anthropics/claude-code/issues/new');
    expect(url).toContain('title=');
    expect(url).toContain('body=');
  });

  it('encodes title and body', () => {
    const url = buildGitHubIssueUrl('Bug with spaces', 'Body with & special');
    expect(url).not.toContain(' ');
  });

  it('handles long body by truncating', () => {
    const longBody = 'x'.repeat(10000);
    const url = buildGitHubIssueUrl('title', longBody);
    expect(url.length).toBeLessThanOrEqual(10000);
  });
});
