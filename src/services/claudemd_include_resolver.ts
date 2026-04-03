/**
 * 第3层：服务层 - CLAUDE.md @include 指令解析器
 *
 * 对应 Claude Code 的 CLAUDE.md @include 指令处理
 * 解析和处理 @include 引用，支持路径解析和循环检测
 */

import * as path from 'node:path';

export interface IncludeDirective {
  path: string;
  resolvedPath: string;
  lineNumber: number;
}

export interface ParseIncludesResult {
  content: string;
  includes: IncludeDirective[];
}

export class ClaudemdIncludeResolver {
  private static readonly INCLUDE_PATTERN = /^@include\s+(\S+)\s*$/;

  parseIncludes(content: string, baseDir: string): ParseIncludesResult {
    const lines = content.split('\n');
    const includes: IncludeDirective[] = [];

    for (let i = 0; i < lines.length; i++) {
      const match = ClaudemdIncludeResolver.INCLUDE_PATTERN.exec(lines[i]);
      if (match) {
        const includePath = match[1];
        const resolvedPath = this.resolvePath(includePath, baseDir);
        includes.push({
          path: includePath,
          resolvedPath,
          lineNumber: i + 1,
        });
      }
    }

    return { content, includes };
  }

  isCircular(resolvedPath: string, seen: Set<string>): boolean {
    return seen.has(resolvedPath);
  }

  buildResolvedContent(
    content: string,
    baseDir: string,
    resolved: Record<string, string>,
  ): string {
    const lines = content.split('\n');
    const result: string[] = [];

    for (const line of lines) {
      const match = ClaudemdIncludeResolver.INCLUDE_PATTERN.exec(line);
      if (match) {
        const includePath = match[1];
        const resolvedPath = this.resolvePath(includePath, baseDir);
        if (resolved[resolvedPath] !== undefined) {
          result.push(resolved[resolvedPath]);
        } else {
          result.push(line);
        }
      } else {
        result.push(line);
      }
    }

    return result.join('\n');
  }

  stripIncludes(content: string): string {
    return content
      .split('\n')
      .filter(line => !ClaudemdIncludeResolver.INCLUDE_PATTERN.test(line))
      .join('\n');
  }

  private resolvePath(includePath: string, baseDir: string): string {
    if (path.isAbsolute(includePath)) return includePath;
    return path.resolve(baseDir, includePath);
  }
}
