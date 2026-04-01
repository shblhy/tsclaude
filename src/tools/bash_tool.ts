/**
 * 第4层：工具层 - Bash 工具
 *
 * 对应 Claude Code 的 src/tools/BashTool/
 * 写操作工具，执行前需要权限检查
 */
import { execSync } from 'node:child_process';
import type { Tool, ToolResult } from './base.js';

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
    return `执行命令: ${cmd}`;
  }

  execute(input: Record<string, unknown>): ToolResult {
    const command = input['command'] as string;
    const timeout = (input['timeout'] as number) ?? 30000;

    try {
      const output = execSync(command, {
        timeout,
        encoding: 'utf-8',
        stdio: ['pipe', 'pipe', 'pipe'],
      });
      return { content: output || '(命令执行成功，无输出)', isError: false };
    } catch (e: any) {
      const stderr = e.stderr?.toString() ?? '';
      const stdout = e.stdout?.toString() ?? '';
      const msg    = [stdout, stderr].filter(Boolean).join('\n') || e.message;
      return { content: msg, isError: true };
    }
  }
}
