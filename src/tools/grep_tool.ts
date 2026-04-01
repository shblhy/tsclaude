/**
 * 第4层：工具层 - Grep 内容搜索工具
 *
 * 对应 Claude Code 的 src/tools/GrepTool/
 * 只读工具，不需要权限询问
 * 使用正则表达式在文件中搜索内容
 */
import * as fs from 'node:fs';
import * as path from 'node:path';
import type { Tool, ToolResult } from './base.js';

export class GrepTool implements Tool {
  readonly name = 'Grep';
  readonly description = '用正则表达式搜索文件内容，返回匹配的文件路径和行';
  readonly inputSchema = {
    type: 'object',
    properties: {
      pattern: { type: 'string', description: '正则表达式模式' },
      path:    { type: 'string', description: '搜索根目录，默认为当前工作目录' },
      glob:    { type: 'string', description: '文件名过滤，如 "*.ts"' },
    },
    required: ['pattern'],
  };

  isReadOnly(): boolean { return true; }
  isConcurrencySafe(): boolean { return true; }

  execute(input: Record<string, unknown>): ToolResult {
    const pattern = input['pattern'] as string;
    const rootDir = (input['path'] as string) || process.cwd();
    const glob    = input['glob'] as string | undefined;

    if (!pattern) {
      return { content: '错误: pattern 不能为空', isError: true };
    }

    try {
      const regex = new RegExp(pattern);
      const globRe = glob ? globToSimpleRegex(glob) : null;
      const results: string[] = [];
      const maxResults = 200;

      walkFiles(rootDir, (filePath) => {
        if (results.length >= maxResults) return;
        const name = path.basename(filePath);
        if (globRe && !globRe.test(name)) return;

        let content: string;
        try { content = fs.readFileSync(filePath, 'utf-8'); } catch { return; }

        const lines = content.split('\n');
        for (let i = 0; i < lines.length; i++) {
          if (regex.test(lines[i])) {
            results.push(`${filePath}:${i + 1}: ${lines[i]}`);
            if (results.length >= maxResults) return;
          }
        }
      });

      if (results.length === 0) {
        return { content: '未找到匹配内容', isError: false };
      }
      return { content: results.join('\n'), isError: false };
    } catch (e: any) {
      return { content: `搜索失败: ${e.message}`, isError: true };
    }
  }
}

const SKIP_DIRS = new Set(['.git', 'node_modules', '.next', '__pycache__', '.venv', 'dist']);
const BINARY_EXTS = new Set(['.png', '.jpg', '.gif', '.ico', '.woff', '.woff2', '.ttf', '.zip', '.gz', '.tar', '.exe', '.so', '.dylib']);

function walkFiles(dir: string, cb: (filePath: string) => void): void {
  let entries: fs.Dirent[];
  try { entries = fs.readdirSync(dir, { withFileTypes: true }); } catch { return; }

  for (const entry of entries) {
    if (entry.isDirectory()) {
      if (!SKIP_DIRS.has(entry.name)) {
        walkFiles(path.join(dir, entry.name), cb);
      }
    } else if (entry.isFile()) {
      const ext = path.extname(entry.name).toLowerCase();
      if (!BINARY_EXTS.has(ext)) {
        cb(path.join(dir, entry.name));
      }
    }
  }
}

function globToSimpleRegex(pattern: string): RegExp {
  const re = pattern
    .replace(/\./g, '\\.')
    .replace(/\*/g, '.*')
    .replace(/\?/g, '.');
  return new RegExp(`^${re}$`);
}
