/**
 * 第4层：工具层 - ListFiles 目录列表工具
 *
 * 对应 Claude Code 的 src/tools/ListFilesTool/
 * 递归列出目录中的文件树，支持深度限制和过滤
 */
import * as fs from 'node:fs';
import * as path from 'node:path';
import type { Tool, ToolResult } from './base.js';

export class ListFilesTool implements Tool {
  readonly name = 'ListFiles';
  readonly description = '列出目录中的文件树，支持深度限制';
  readonly inputSchema = {
    type: 'object',
    properties: {
      path:  { type: 'string', description: '要列出的目录路径，默认为当前目录' },
      depth: { type: 'number', description: '最大递归深度，默认 3' },
    },
    required: [],
  };

  isReadOnly(): boolean { return true; }
  isConcurrencySafe(): boolean { return true; }

  execute(input: Record<string, unknown>): ToolResult {
    const dirPath = String(input['path'] || process.cwd());
    const maxDepth = (input['depth'] as number) ?? 3;

    try {
      const stat = fs.statSync(dirPath);
      if (!stat.isDirectory()) {
        return { content: `错误: ${dirPath} 不是目录`, isError: true };
      }

      const lines: string[] = [];
      this.walk(dirPath, '', 0, maxDepth, lines);

      if (lines.length === 0) {
        return { content: '(空目录)', isError: false };
      }

      return { content: lines.join('\n'), isError: false };
    } catch (e: any) {
      return { content: `列目录失败: ${e.message}`, isError: true };
    }
  }

  private walk(dir: string, prefix: string, depth: number, maxDepth: number, lines: string[]): void {
    if (depth > maxDepth) {
      lines.push(`${prefix}...（深度限制 ${maxDepth}）`);
      return;
    }

    let entries: fs.Dirent[];
    try {
      entries = fs.readdirSync(dir, { withFileTypes: true });
    } catch {
      return;
    }

    // 过滤隐藏文件和常见忽略目录
    const filtered = entries.filter(e => {
      if (e.name.startsWith('.') && depth > 0) return false;
      if (SKIP_DIRS.has(e.name)) return false;
      return true;
    });

    filtered.sort((a, b) => {
      // 目录优先
      if (a.isDirectory() !== b.isDirectory()) return a.isDirectory() ? -1 : 1;
      return a.name.localeCompare(b.name);
    });

    for (let i = 0; i < filtered.length; i++) {
      const entry = filtered[i];
      const isLast = i === filtered.length - 1;
      const connector = isLast ? '└── ' : '├── ';
      const childPrefix = isLast ? prefix + '    ' : prefix + '│   ';

      lines.push(`${prefix}${connector}${entry.name}${entry.isDirectory() ? '/' : ''}`);

      if (entry.isDirectory()) {
        this.walk(path.join(dir, entry.name), childPrefix, depth + 1, maxDepth, lines);
      }
    }
  }
}

const SKIP_DIRS = new Set([
  'node_modules', '.git', 'dist', 'build', '__pycache__',
  '.next', '.nuxt', 'coverage', '.cache', 'venv', '.venv',
]);
