/**
 * 第3层：服务层 - Bug 报告收集与格式化
 *
 * 对应 Claude Code 的 src/components/Feedback.tsx
 *
 * 核心职责：
 * - 收集系统信息（OS、Node、git、模型等）
 * - 脱敏敏感信息（API key、AWS key、GCP key）
 * - 格式化为 Markdown bug 报告
 * - 构建 GitHub Issue URL
 */

import * as os from 'node:os';
import * as child_process from 'node:child_process';

// ── 敏感信息脱敏 ──

/**
 * 脱敏字符串中的敏感信息
 *
 * 处理：
 * - Anthropic API key (sk-ant-...)
 * - AWS key (AKIA...)
 * - GCP key (AIzaSy...)
 * - x-api-key header
 */
export function redactSensitiveInfo(text: string): string {
  let result = text;

  // Anthropic API keys
  result = result.replace(/(sk-ant[A-Za-z0-9_-]{10,})/g, '[REDACTED_API_KEY]');

  // AWS AKIA keys
  result = result.replace(/(AKIA[A-Z0-9]{16})/g, '[REDACTED_AWS_KEY]');

  // Google Cloud keys
  result = result.replace(/(AIza[A-Za-z0-9_-]{35})/g, '[REDACTED_GCP_KEY]');

  // Generic x-api-key headers
  result = result.replace(
    /(["']?x-api-key["']?\s*[:=]\s*["']?)[^"',\s)}\]]+/gi,
    '$1[REDACTED_API_KEY]',
  );

  return result;
}

// ── 系统信息收集 ──

export interface BugReportInfo {
  platform: string;
  arch: string;
  nodeVersion: string;
  model: string;
  messageCount: number;
  version: string;
  cwd: string;
  datetime: string;
  shell: string;
  gitBranch: string | null;
  gitRepo: boolean;
}

/**
 * 收集 bug 报告所需的系统信息
 */
export function collectBugReportInfo(opts: {
  cwd: string;
  model: string;
  messageCount: number;
  version?: string;
}): BugReportInfo {
  const { cwd, model, messageCount, version } = opts;

  // git 信息
  let gitBranch: string | null = null;
  let gitRepo = false;
  try {
    child_process.execSync('git rev-parse --git-dir', {
      cwd,
      stdio: 'ignore',
    });
    gitRepo = true;
    gitBranch = child_process
      .execSync('git rev-parse --abbrev-ref HEAD', {
        cwd,
        encoding: 'utf-8',
      })
      .trim();
  } catch {
    // not a git repo
  }

  return {
    platform: `${os.platform()} ${os.release()}`,
    arch: os.arch(),
    nodeVersion: process.version,
    model,
    messageCount,
    version: version ?? 'unknown',
    cwd,
    datetime: new Date().toISOString(),
    shell: process.env['SHELL'] ?? process.env['ComSpec'] ?? 'unknown',
    gitBranch,
    gitRepo,
  };
}

// ── 报告格式化 ──

/**
 * 将系统信息格式化为 Markdown bug 报告
 */
export function formatBugReport(info: BugReportInfo, description?: string): string {
  const lines: string[] = [];

  if (description) {
    lines.push('## 问题描述', '', description, '');
  }

  lines.push(
    '## 环境信息',
    '',
    `| 项目 | 值 |`,
    `|------|------|`,
    `| **平台** | ${info.platform} |`,
    `| **架构** | ${info.arch} |`,
    `| **Node.js** | ${info.nodeVersion} |`,
    `| **Shell** | ${info.shell} |`,
    `| **模型** | ${info.model} |`,
    `| **版本** | ${info.version} |`,
    `| **消息数** | ${info.messageCount} |`,
    `| **Git 仓库** | ${info.gitRepo ? '是' : '否'} |`,
  );

  if (info.gitBranch) {
    lines.push(`| **Git 分支** | ${info.gitBranch} |`);
  }

  lines.push(
    `| **时间** | ${info.datetime} |`,
    '',
  );

  return lines.join('\n');
}

// ── GitHub Issue URL ──

const GITHUB_URL_LIMIT = 7250;
const GITHUB_ISSUES_URL = 'https://github.com/anthropics/claude-code/issues/new';

/**
 * 构建 GitHub Issue URL
 * 超长 body 会被截断以适应 URL 长度限制
 */
export function buildGitHubIssueUrl(title: string, body: string): string {
  const encodedTitle = encodeURIComponent(title);
  const baseUrl = `${GITHUB_ISSUES_URL}?title=${encodedTitle}&body=`;

  const availableSpace = GITHUB_URL_LIMIT - baseUrl.length;
  let truncatedBody = body;
  if (encodeURIComponent(body).length > availableSpace) {
    // 二分法找到最大不超限的长度
    let lo = 0;
    let hi = body.length;
    while (lo < hi) {
      const mid = Math.ceil((lo + hi) / 2);
      if (encodeURIComponent(body.slice(0, mid)).length <= availableSpace) {
        lo = mid;
      } else {
        hi = mid - 1;
      }
    }
    truncatedBody = body.slice(0, lo) + '\n\n...(已截断)';
  }

  return `${baseUrl}${encodeURIComponent(truncatedBody)}`;
}
