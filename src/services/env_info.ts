/**
 * 第3层：服务层 - 环境信息收集
 *
 * 对应 Claude Code 的 env context provider
 * 收集运行环境信息注入系统提示词
 */
import { execSync } from 'node:child_process';
import * as os from 'node:os';
import * as path from 'node:path';

export function collectEnvInfo(cwd: string): string {
  const parts: string[] = [];

  parts.push(`Platform: ${os.platform()}`);
  parts.push(`Shell: ${path.basename(process.env.SHELL || 'unknown')}`);
  parts.push(`OS: ${os.type()} ${os.release()}`);
  parts.push(`CWD: ${cwd}`);
  parts.push(`Date: ${new Date().toISOString().split('T')[0]}`);

  // Git 信息
  const gitBranch = run('git rev-parse --abbrev-ref HEAD', cwd);
  if (gitBranch) {
    parts.push(`Git branch: ${gitBranch}`);
    parts.push('Git repo: yes');

    // Git 用户
    const gitUser = run('git config user.name', cwd);
    if (gitUser) parts.push(`Git user: ${gitUser}`);

    // 最近 3 条 commit
    const recentCommits = run('git log --oneline -3 2>/dev/null', cwd);
    if (recentCommits) {
      parts.push(`Recent commits:\n${recentCommits}`);
    }

    // Git status 摘要
    const statusShort = run('git status --short 2>/dev/null', cwd);
    if (statusShort) {
      const lines = statusShort.split('\n').filter(Boolean);
      const modified = lines.filter(l => l.startsWith(' M') || l.startsWith('M ')).length;
      const added = lines.filter(l => l.startsWith('A ') || l.startsWith('??')).length;
      const deleted = lines.filter(l => l.startsWith('D ') || l.startsWith(' D')).length;
      const summary = [`${lines.length} changed`];
      if (modified) summary.push(`${modified} modified`);
      if (added) summary.push(`${added} new`);
      if (deleted) summary.push(`${deleted} deleted`);
      parts.push(`Git status: ${summary.join(', ')}`);
    } else {
      parts.push('Git status: clean');
    }
  }

  return parts.join('\n');
}

function run(cmd: string, cwd: string): string {
  try {
    return execSync(cmd, { cwd, encoding: 'utf-8', timeout: 3000, stdio: ['pipe', 'pipe', 'pipe'] }).trim();
  } catch {
    return '';
  }
}
