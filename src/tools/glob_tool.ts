/**
 * 第4层：工具层 - Glob 文件搜索工具
 *
 * 对应 Claude Code 的 src/tools/GlobTool/
 * 只读工具，不需要权限询问
 * 支持 ** 和 * 通配符的文件搜索
 */
import * as fs from 'node:fs';
import * as path from 'node:path';
import type { Tool, ToolResult } from './base.js';

export class GlobTool implements Tool {
  readonly name = 'Glob';
  readonly description = '按 glob 模式搜索文件路径（支持 ** 和 * 通配符）';
  readonly inputSchema = {
    type: 'object',
    properties: {
      pattern: { type: 'string', description: 'glob 模式，如 "**/*.ts" 或 "src/**/*.js"' },
      path:    { type: 'string', description: '搜索根目录，默认为当前工作目录' },
    },
    required: ['pattern'],
  };

  isReadOnly(): boolean { return true; }
  isConcurrencySafe(): boolean { return true; }

  execute(input: Record<string, unknown>): ToolResult {
    const pattern  = input['pattern'] as string;
    const rootDir  = (input['path'] as string) || process.cwd();

    if (!pattern) {
      return { content: '错误: pattern 不能为空', isError: true };
    }

    try {
      if (!fs.existsSync(rootDir)) {
        return { content: `目录不存在: ${rootDir}`, isError: true };
      }

      const regex   = globToRegex(pattern);
      const matches = walkAndMatch(rootDir, rootDir, regex, 1000);

      if (matches.length === 0) {
        return { content: '未找到匹配的文件', isError: false };
      }

      return { content: matches.join('\n'), isError: false };
    } catch (e: any) {
      return { content: `搜索失败: ${e.message}`, isError: true };
    }
  }
}

/** 将 glob 模式转为正则表达式 */
function globToRegex(pattern: string): RegExp {
  let re = '';
  let i = 0;
  while (i < pattern.length) {
    const c = pattern[i];
    if (c === '*' && pattern[i + 1] === '*') {
      // ** 匹配任意路径（含目录分隔符）
      re += '.*';
      i += 2;
      if (pattern[i] === '/') i++; // 跳过 **/  后的 /
    } else if (c === '*') {
      // * 匹配单层（不含目录分隔符）
      re += '[^/]*';
      i++;
    } else if (c === '?') {
      re += '[^/]';
      i++;
    } else if (c === '.') {
      re += '\\.';
      i++;
    } else if (c === '{') {
      re += '(';
      i++;
    } else if (c === '}') {
      re += ')';
      i++;
    } else if (c === ',') {
      re += '|';
      i++;
    } else {
      re += c;
      i++;
    }
  }
  return new RegExp(`^${re}$`);
}

/** 递归遍历目录，收集匹配的文件路径 */
function walkAndMatch(base: string, dir: string, regex: RegExp, limit: number): string[] {
  const results: string[] = [];
  const skipDirs = new Set(['.git', 'node_modules', '.next', '__pycache__', '.venv', 'dist']);

  function walk(currentDir: string) {
    if (results.length >= limit) return;

    let entries: fs.Dirent[];
    try {
      entries = fs.readdirSync(currentDir, { withFileTypes: true });
    } catch { return; }

    for (const entry of entries) {
      if (results.length >= limit) return;

      if (entry.isDirectory() && skipDirs.has(entry.name)) continue;

      const fullPath = path.join(currentDir, entry.name);
      const relPath  = path.relative(base, fullPath);

      if (entry.isDirectory()) {
        walk(fullPath);
      } else if (regex.test(relPath)) {
        results.push(fullPath);
      }
    }
  }

  walk(dir);
  return results;
}
