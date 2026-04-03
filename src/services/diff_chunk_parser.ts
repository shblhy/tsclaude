/**
 * DiffChunkParser - Diff 块解析器
 *
 * 对应 Claude Code 中处理文件差异（unified diff）的功能。
 * 将 unified diff 格式的文本解析为结构化的 hunk 数组，
 * 每个 hunk 包含头部信息和行级变更数据。
 */

export type LineType = 'add' | 'remove' | 'context';

export interface DiffLine {
  type: LineType;
  content: string;
}

export interface DiffChunk {
  oldStart: number;
  oldLines: number;
  newStart: number;
  newLines: number;
  lines: DiffLine[];
}

export interface ChangeCount {
  added: number;
  removed: number;
  context: number;
}

/** 匹配 unified diff hunk 头部，例如 @@ -1,3 +1,4 @@ */
const HUNK_HEADER_RE = /^@@ -(\d+)(?:,(\d+))? \+(\d+)(?:,(\d+))? @@/;

export class DiffChunkParser {
  /**
   * 解析 unified diff 字符串，返回 hunk 数组
   */
  parse(diff: string): DiffChunk[] {
    if (!diff.trim()) return [];

    const lines = diff.split('\n');
    const chunks: DiffChunk[] = [];
    let current: DiffChunk | null = null;

    for (const line of lines) {
      const match = HUNK_HEADER_RE.exec(line);
      if (match) {
        // 开始新的 hunk
        if (current) chunks.push(current);
        current = {
          oldStart: parseInt(match[1], 10),
          oldLines: match[2] !== undefined ? parseInt(match[2], 10) : 1,
          newStart: parseInt(match[3], 10),
          newLines: match[4] !== undefined ? parseInt(match[4], 10) : 1,
          lines: [],
        };
        continue;
      }

      if (!current) continue; // 忽略 hunk 头之前的行（如 --- +++ 头部）

      if (line.startsWith('+')) {
        current.lines.push({ type: 'add', content: line });
      } else if (line.startsWith('-')) {
        current.lines.push({ type: 'remove', content: line });
      } else if (line.startsWith(' ')) {
        current.lines.push({ type: 'context', content: line });
      }
      // 其他行（空行等）忽略
    }

    if (current) chunks.push(current);
    return chunks;
  }

  /**
   * 统计多个 hunk 中各类行数
   */
  countChanges(chunks: DiffChunk[]): ChangeCount {
    const result: ChangeCount = { added: 0, removed: 0, context: 0 };
    for (const chunk of chunks) {
      for (const line of chunk.lines) {
        if (line.type === 'add') result.added++;
        else if (line.type === 'remove') result.removed++;
        else result.context++;
      }
    }
    return result;
  }
}
