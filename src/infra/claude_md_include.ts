/**
 * 第1层：基础设施层 - CLAUDE.md @include 指令处理器
 *
 * 解析 CLAUDE.md 中的 @include path/to/file.md 行，
 * 递归展开包含内容，并防止循环引用。
 */
import * as fs from 'node:fs';
import * as path from 'node:path';

export interface IncludeResult {
  /** 展开后的完整内容 */
  content: string;
  /** 所有被加载的文件路径（含主文件） */
  loadedFiles: string[];
  /** 被跳过的循环引用路径 */
  skippedFiles: string[];
}

/**
 * 解析 CLAUDE.md 内容中的 @include 指令行。
 * 格式：`@include path/to/file.md`（行首，可有空白前缀）
 *
 * @param content 文件内容
 * @returns 包含的路径数组（按出现顺序）
 */
export function parseIncludeDirectives(content: string): string[] {
  const includes: string[] = [];
  for (const line of content.split('\n')) {
    const m = line.match(/^\s*@include\s+(.+?)\s*$/);
    if (m) includes.push(m[1]);
  }
  return includes;
}

/**
 * 展开单个文件（递归处理 @include 指令）
 *
 * @param filePath 要展开的文件绝对路径
 * @param visited 已访问文件路径集合（防循环引用）
 * @param result 累积结果
 * @returns 展开后的内容
 */
function expandFile(
  filePath: string,
  visited: Set<string>,
  result: IncludeResult
): string {
  const resolved = path.resolve(filePath);

  // 循环引用检测
  if (visited.has(resolved)) {
    result.skippedFiles.push(resolved);
    return `<!-- @include skipped (circular): ${resolved} -->`;
  }

  // 文件不存在
  if (!fs.existsSync(resolved)) {
    result.skippedFiles.push(resolved);
    return `<!-- @include not found: ${resolved} -->`;
  }

  visited.add(resolved);
  result.loadedFiles.push(resolved);

  let content: string;
  try {
    content = fs.readFileSync(resolved, 'utf-8');
  } catch {
    result.skippedFiles.push(resolved);
    visited.delete(resolved);
    return `<!-- @include read error: ${resolved} -->`;
  }

  const baseDir = path.dirname(resolved);
  const lines = content.split('\n');
  const outputLines: string[] = [];

  for (const line of lines) {
    const m = line.match(/^\s*@include\s+(.+?)\s*$/);
    if (m) {
      const includePath = path.resolve(baseDir, m[1]);
      outputLines.push(expandFile(includePath, visited, result));
    } else {
      outputLines.push(line);
    }
  }

  visited.delete(resolved);
  return outputLines.join('\n');
}

/**
 * 解析并展开 CLAUDE.md 文件（支持 @include 递归展开）
 *
 * @param filePath CLAUDE.md 文件路径
 * @returns IncludeResult
 */
export function expandClaudeMdIncludes(filePath: string): IncludeResult {
  const result: IncludeResult = {
    content: '',
    loadedFiles: [],
    skippedFiles: [],
  };

  const resolved = path.resolve(filePath);
  const visited = new Set<string>();

  result.content = expandFile(resolved, visited, result);
  return result;
}

/**
 * 从内容字符串展开 @include（给出基础目录）
 *
 * @param content 文件内容字符串
 * @param baseDir 用于解析相对路径的基础目录
 * @param visited 已访问路径集合
 * @param result 累积结果
 * @returns 展开后的内容
 */
export function expandContentIncludes(
  content: string,
  baseDir: string,
  visited?: Set<string>,
  result?: IncludeResult
): IncludeResult {
  const r: IncludeResult = result ?? {
    content: '',
    loadedFiles: [],
    skippedFiles: [],
  };
  const v: Set<string> = visited ?? new Set<string>();

  const lines = content.split('\n');
  const outputLines: string[] = [];

  for (const line of lines) {
    const m = line.match(/^\s*@include\s+(.+?)\s*$/);
    if (m) {
      const includePath = path.resolve(baseDir, m[1]);
      outputLines.push(expandFile(includePath, v, r));
    } else {
      outputLines.push(line);
    }
  }

  r.content = outputLines.join('\n');
  return r;
}
