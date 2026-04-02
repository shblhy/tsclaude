/**
 * 第4层：工具层 - Bash 工具
 *
 * 对应 Claude Code 的 src/tools/BashTool/
 * 写操作工具，执行前需要权限检查
 */
import { execSync } from 'node:child_process';
import type { Tool, ToolResult } from './base.js';
import { getDestructiveCommandWarning } from '../services/command_safety.js';

export class BashTool implements Tool {
  readonly name = 'Bash';
  readonly description = '在 shell 中执行命令，返回 stdout 和 stderr';
  readonly inputSchema = {
    type: 'object',
    properties: {
      command:     { type: 'string', description: '要执行的 shell 命令' },
      description: { type: 'string', description: '说明此命令的目的' },
      timeout:     { type: 'number', description: '超时毫秒数，默认30000' },
    },
    required: ['command'],
  };

  isReadOnly(): boolean { return false; }
  isConcurrencySafe(): boolean { return false; }

  describeAction(input: Record<string, unknown>): string {
    const cmd = String(input['command'] || '').slice(0, 80);
    const warning = getDestructiveCommandWarning(String(input['command'] || ''));
    if (warning) {
      return `执行命令: ${cmd}\n  ⚠ ${warning}`;
    }
    return `执行命令: ${cmd}`;
  }

  /** 获取破坏性命令警告（供权限检查器使用） */
  getDestructiveWarning(input: Record<string, unknown>): string | null {
    return getDestructiveCommandWarning(String(input['command'] || ''));
  }

  execute(input: Record<string, unknown>): ToolResult {
    const command = input['command'] as string;
    const timeout = (input['timeout'] as number) ?? 30000;

    const start = Date.now();
    try {
      const output = execSync(command, {
        timeout,
        encoding: 'utf-8',
        cwd: process.cwd(),
        stdio: ['pipe', 'pipe', 'pipe'],
      });
      const elapsed = Date.now() - start;
      const suffix = elapsed >= 1000 ? `\n(${(elapsed / 1000).toFixed(1)}s)` : '';
      return { content: (output || '(命令执行成功，无输出)') + suffix, isError: false };
    } catch (e: any) {
      const elapsed = Date.now() - start;
      const stderr = e.stderr?.toString() ?? '';
      const stdout = e.stdout?.toString() ?? '';
      let msg = [stdout, stderr].filter(Boolean).join('\n') || e.message;
      if (e.killed) {
        msg = `命令超时（${(timeout / 1000).toFixed(0)}s 限制）\n${msg}`;
      }
      if (elapsed >= 1000) {
        msg += `\n(${(elapsed / 1000).toFixed(1)}s)`;
      }
      return { content: msg, isError: true };
    }
  }
}
