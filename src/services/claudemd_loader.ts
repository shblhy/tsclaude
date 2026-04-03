/**
 * 第3层：服务层 - 带 @include 指令处理的 CLAUDE.md 加载器
 *
 * 功能：
 * 1. 解析文件中的 @include 指令（相对/绝对路径）
 * 2. 递归内联包含文件内容（替换指令行）
 * 3. 循环引用检测（visited set）
 * 4. 最大嵌套深度保护
 * 5. 外部路径标记（需要安全确认）
 * 6. 批量加载接口
 */
import * as fs from 'node:fs';
import * as path from 'node:path';

export interface IncludeDirective {
  /** @include 指向的路径（原始） */
  path: string;
  /** 所在行号（1-based） */
  line: number;
}

export interface LoadResult {
  /** 展开 @include 后的最终内容 */
  content: string;
  /** 成功内联的文件路径列表 */
  includes: string[];
  /** 在 projectRoot 外部的包含文件（需要用户确认） */
  externalIncludes: string[];
  /** 加载/解析过程中产生的错误描述 */
  errors: string[];
}

export interface ClaudeMdLoaderOptions {
  /** 最大嵌套深度，超出则报错（默认 5） */
  maxDepth?: number;
  /** 项目根目录，用于判断外部 include */
  projectRoot?: string;
}

// ──────────────────────────────────────────────────────────
// parseIncludeDirectives
// ──────────────────────────────────────────────────────────

/**
 * 从文本中提取所有 @include 指令
 * 跳过代码块（``` 围栏）内的指令
 */
export function parseIncludeDirectives(text: string): IncludeDirective[] {
  const lines = text.split('\n');
  const result: IncludeDirective[] = [];
  let inCodeBlock = false;

  for (let i = 0; i < lines.length; i++) {
    const raw = lines[i];
    const trimmed = raw.trim();

    // 检测代码块开关
    if (trimmed.startsWith('```')) {
      inCodeBlock = !inCodeBlock;
      continue;
    }

    if (inCodeBlock) continue;

    // 匹配 @include <path>（允许前导空格）
    const match = trimmed.match(/^@include\s+(\S+)/);
    if (match) {
      result.push({ path: match[1].trim(), line: i + 1 });
    }
  }

  return result;
}

// ──────────────────────────────────────────────────────────
// ClaudeMdLoader
// ──────────────────────────────────────────────────────────

export class ClaudeMdLoader {
  private readonly _maxDepth: number;
  private readonly _projectRoot: string | undefined;

  constructor(options: ClaudeMdLoaderOptions = {}) {
    this._maxDepth = options.maxDepth ?? 5;
    this._projectRoot = options.projectRoot;
  }

  /**
   * 加载单个文件（含递归 @include 展开）
   */
  load(filePath: string): LoadResult {
    const result: LoadResult = {
      content: '',
      includes: [],
      externalIncludes: [],
      errors: [],
    };

    let rawContent: string;
    try {
      rawContent = fs.readFileSync(filePath, 'utf-8');
    } catch (err) {
      result.errors.push(`Failed to read "${filePath}": ${(err as Error).message}`);
      return result;
    }

    const visited = new Set<string>([path.resolve(filePath)]);
    result.content = this._expand(rawContent, path.resolve(filePath), visited, 0, result);
    return result;
  }

  /**
   * 批量加载多个文件
   */
  loadMany(filePaths: string[]): LoadResult[] {
    return filePaths.map(p => this.load(p));
  }

  // ── private ──────────────────────────────────────────

  private _expand(
    text: string,
    currentFile: string,
    visited: Set<string>,
    depth: number,
    result: LoadResult,
  ): string {
    const directives = parseIncludeDirectives(text);
    if (directives.length === 0) return text;

    const lines = text.split('\n');

    // 处理每条指令（从后往前替换，避免行号偏移）
    const replacements: Array<{ lineIdx: number; replacement: string }> = [];

    for (const directive of directives) {
      const lineIdx = directive.line - 1; // 转 0-based
      const includePath = this._resolve(directive.path, path.dirname(currentFile));

      // 深度检查
      if (depth >= this._maxDepth) {
        result.errors.push(
          `@include depth limit (${this._maxDepth}) exceeded at "${includePath}" (included from "${currentFile}")`
        );
        replacements.push({ lineIdx, replacement: `<!-- @include depth limit exceeded: ${directive.path} -->` });
        continue;
      }

      // 循环引用检查
      if (visited.has(includePath)) {
        result.errors.push(
          `Circular @include detected: "${includePath}" is already in the inclusion chain`
        );
        replacements.push({ lineIdx, replacement: `<!-- @include circular reference: ${directive.path} -->` });
        continue;
      }

      // 读取目标文件
      let includeContent: string;
      try {
        includeContent = fs.readFileSync(includePath, 'utf-8');
      } catch {
        result.errors.push(`@include target not found: "${includePath}" (referenced from "${currentFile}" line ${directive.line})`);
        replacements.push({ lineIdx, replacement: `<!-- @include not found: ${directive.path} -->` });
        continue;
      }

      // 标记外部包含
      if (this._projectRoot && !includePath.startsWith(path.resolve(this._projectRoot))) {
        result.externalIncludes.push(includePath);
      }

      result.includes.push(includePath);

      // 递归展开
      const childVisited = new Set(visited);
      childVisited.add(includePath);
      const expanded = this._expand(includeContent, includePath, childVisited, depth + 1, result);
      replacements.push({ lineIdx, replacement: expanded });
    }

    // 从后往前替换，保持行号准确
    replacements.sort((a, b) => b.lineIdx - a.lineIdx);
    for (const { lineIdx, replacement } of replacements) {
      lines.splice(lineIdx, 1, replacement);
    }

    return lines.join('\n');
  }

  private _resolve(includePath: string, fromDir: string): string {
    if (path.isAbsolute(includePath)) {
      return path.normalize(includePath);
    }
    return path.resolve(fromDir, includePath);
  }
}
