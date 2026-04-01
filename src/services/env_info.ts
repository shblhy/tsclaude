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
    const isRepo = run('git rev-parse --is-inside-work-tree', cwd);
    if (isRepo === 'true') {
      parts.push('Git repo: yes');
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
