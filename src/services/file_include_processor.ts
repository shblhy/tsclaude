/**
 * 第3层：服务层 - 用户输入中的 @path 文件展开处理器
 *
 * 功能：
 * 1. 从用户输入文本中提取 @path 引用
 * 2. 解析相对路径（基于 cwd）和绝对路径
 * 3. 读取文件内容并内联替换原始 @path 标记
 * 4. 超大文件截断（maxBytes 限制）
 * 5. 错误收集（文件不存在、读取失败）
 */
import * as fs from 'node:fs';
import * as path from 'node:path';

export interface FileMention {
  /** 原始 @path 字符串（不含 @） */
  path: string;
  /** 在输入文本中的起始偏移 */
  offset: number;
}

export interface FileExpansion {
  /** 原始 @path 引用 */
  original: string;
  /** 解析后的绝对路径 */
  resolved: string;
  /** 是否被截断 */
  truncated: boolean;
  /** 展开的内容 */
  content: string;
}

export interface ProcessResult {
  /** 展开后的文本 */
  text: string;
  /** 成功展开的文件列表 */
  expansions: FileExpansion[];
  /** 展开过程中的错误信息 */
  errors: string[];
}

export interface FileIncludeProcessorOptions {
  /** 当前工作目录（用于解析相对路径） */
  cwd: string;
  /** 最大读取字节数（默认 100KB） */
  maxBytes?: number;
}

// @path 匹配正则：@后跟合法路径字符（支持 ./、../、/ 和无前缀）
const AT_PATH_RE = /@(\.{0,2}\/[^\s,;'")\]]+|[^\s@,;'")\]]+\.[a-zA-Z0-9]+)/g;

/**
 * 从文本中提取所有 @path 引用（不去重，保留位置信息）
 */
export function extractFileMentions(text: string): FileMention[] {
  const mentions: FileMention[] = [];
  let match: RegExpExecArray | null;
  const re = new RegExp(AT_PATH_RE.source, 'g');

  while ((match = re.exec(text)) !== null) {
    mentions.push({ path: match[1], offset: match.index });
  }

  return mentions;
}

export class FileIncludeProcessor {
  private readonly _cwd: string;
  private readonly _maxBytes: number;

  constructor(opts: FileIncludeProcessorOptions) {
    this._cwd = opts.cwd;
    this._maxBytes = opts.maxBytes ?? 100_000; // 100KB
  }

  /**
   * 处理用户输入文本，展开其中的 @path 引用
   */
  process(text: string): ProcessResult {
    const mentions = extractFileMentions(text);
    const result: ProcessResult = { text, expansions: [], errors: [] };

    if (mentions.length === 0) return result;

    // 从后往前替换，保持偏移正确
    let processed = text;
    const replacements: Array<{ original: string; replacement: string }> = [];

    for (const mention of mentions) {
      const resolved = this._resolve(mention.path);
      const atRef = `@${mention.path}`;

      let fileContent: string;
      try {
        fileContent = fs.readFileSync(resolved, 'utf-8');
      } catch {
        result.errors.push(`Cannot read file: "${resolved}" (referenced as @${mention.path})`);
        continue;
      }

      let truncated = false;
      const bytes = Buffer.byteLength(fileContent, 'utf-8');
      if (bytes > this._maxBytes) {
        fileContent = fileContent.slice(0, this._maxBytes) + '\n... [truncated]';
        truncated = true;
      }

      const lang = this._detectLang(resolved);
      const replacement = this._formatBlock(resolved, fileContent, lang);

      result.expansions.push({ original: atRef, resolved, truncated, content: fileContent });
      replacements.push({ original: atRef, replacement });
    }

    // 替换（简单字符串替换，从后往前避免偏移错位）
    for (const { original, replacement } of replacements) {
      processed = processed.replace(original, replacement);
    }

    result.text = processed;
    return result;
  }

  // ── private ──────────────────────────────────────────

  private _resolve(p: string): string {
    if (path.isAbsolute(p)) return path.normalize(p);
    return path.resolve(this._cwd, p);
  }

  private _detectLang(filePath: string): string {
    const ext = path.extname(filePath).slice(1).toLowerCase();
    const MAP: Record<string, string> = {
      ts: 'typescript', js: 'javascript', tsx: 'tsx', jsx: 'jsx',
      py: 'python', go: 'go', rs: 'rust', java: 'java',
      md: 'markdown', json: 'json', yaml: 'yaml', yml: 'yaml',
      sh: 'bash', txt: '', html: 'html', css: 'css',
    };
    return MAP[ext] ?? ext;
  }

  private _formatBlock(filePath: string, content: string, lang: string): string {
    return `\`\`\`${lang}\n// File: ${filePath}\n${content}\n\`\`\``;
  }
}
