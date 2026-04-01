/**
 * 第4层：工具层 - ListFiles 工具
 *
 * 列出目录内容，显示文件/目录名称和类型
 * 只读工具，无需权限检查
 */
import * as fs from 'node:fs';
import * as path from 'node:path';
import type { Tool, ToolResult } from './base.js';

export class ListFilesTool implements Tool {
  readonly name = 'ListFiles';
  readonly description = '列出指定目录中的文件和子目录';
  readonly inputSchema = {
    type: 'object',
    properties: {
      path: { type: 'string', description: '要列出的目录路径（绝对路径）' },
    },
    required: ['path'],
  };

  isReadOnly(): boolean { return true; }
  isConcurrencySafe(): boolean { return true; }

  describeAction(input: Record<string, unknown>): string {
    const p = String(input['path'] || '').split('/').slice(-2).join('/');
    return `列出目录: ${p}`;
  }

  execute(input: Record<string, unknown>): ToolResult {
    const dirPath = String(input['path'] || '').trim();

    if (!dirPath) {
      return { content: '错误: path 不能为空', isError: true };
    }

    try {
      if (!fs.existsSync(dirPath)) {
        return { content: `目录不存在: ${dirPath}`, isError: true };
      }

      const stat = fs.statSync(dirPath);
      if (!stat.isDirectory()) {
        return { content: `不是目录: ${dirPath}`, isError: true };
      }

      const entries = fs.readdirSync(dirPath, { withFileTypes: true });
      const lines: string[] = [];

      // 先目录后文件，各自按名称排序
      const dirs  = entries.filter(e => e.isDirectory()).sort((a, b) => a.name.localeCompare(b.name));
      const files = entries.filter(e => !e.isDirectory()).sort((a, b) => a.name.localeCompare(b.name));

      for (const d of dirs) {
        lines.push(`  ${d.name}/`);
      }
      for (const f of files) {
        const size = this.formatSize(fs.statSync(path.join(dirPath, f.name)).size);
        lines.push(`  ${f.name}  ${size}`);
      }

      const header = `${dirPath}  (${dirs.length} 目录, ${files.length} 文件)`;
      return { content: [header, ...lines].join('\n'), isError: false };
    } catch (e: any) {
      return { content: `列出失败: ${e.message}`, isError: true };
    }
  }

  private formatSize(bytes: number): string {
    if (bytes < 1024) return `${bytes}B`;
    if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)}K`;
    return `${(bytes / (1024 * 1024)).toFixed(1)}M`;
  }
}
