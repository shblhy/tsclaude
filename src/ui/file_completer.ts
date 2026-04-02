/**
 * 第2层：UI 层 - 文件路径 Tab 补全
 *
 * 对应 Claude Code REPL 中 @mention 触发的文件路径自动补全
 *
 * 功能：
 * - 检测输入中最后一个 @path 片段
 * - 列出目录内容进行补全
 * - 目录加 / 后缀，支持递归补全
 */
import * as fs from 'node:fs';
import * as path from 'node:path';

/**
 * 从输入中提取最后一个 @mention 的路径部分
 * 返回 null 表示没有活跃的 @mention
 */
export function extractLastMention(input: string): string | null {
  // Find the last @ that is either at start or preceded by whitespace
  let lastAt = -1;
  for (let i = input.length - 1; i >= 0; i--) {
    if (input[i] === '@' && (i === 0 || /\s/.test(input[i - 1]))) {
      lastAt = i;
      break;
    }
  }
  if (lastAt < 0) return null;
  return input.slice(lastAt + 1);
}

/**
 * 文件路径补全器
 *
 * @param line 当前输入行
 * @param cwd 工作目录
 * @returns [completions, line] 格式，兼容 readline completer
 */
export function filePathCompleter(
  line: string,
  cwd: string,
): [string[], string] {
  const partial = extractLastMention(line);
  if (partial === null) return [[], line];

  // Split partial into directory and filename prefix
  const lastSlash = partial.lastIndexOf('/');
  let dirPart: string;
  let filePrefix: string;

  if (lastSlash >= 0) {
    dirPart = partial.slice(0, lastSlash + 1);
    filePrefix = partial.slice(lastSlash + 1);
  } else {
    dirPart = '';
    filePrefix = partial;
  }

  const searchDir = path.resolve(cwd, dirPart);

  try {
    const entries = fs.readdirSync(searchDir, { withFileTypes: true });
    const matches: string[] = [];

    for (const entry of entries) {
      // Skip hidden files
      if (entry.name.startsWith('.')) continue;

      if (entry.name.toLowerCase().startsWith(filePrefix.toLowerCase())) {
        const isDir = entry.isDirectory();
        const completion = dirPart + entry.name + (isDir ? '/' : '');
        // Reconstruct the full line with this completion
        const prefix = line.slice(0, line.lastIndexOf('@') + 1);
        matches.push(prefix + completion);
      }
    }

    return [matches, line];
  } catch {
    return [[], line];
  }
}
