/**
 * 第3层：服务层 - 差异补丁应用器
 *
 * 将 unified diff 的 hunk 应用到原始文本：
 * - 逐行处理 +/- 操作
 * - 支持多 hunk（从后往前应用以避免行号偏移）
 * - 新文件创建
 * - 影响范围计算
 */

export interface DiffHunk {
  oldStart: number;
  oldCount: number;
  newStart: number;
  newCount: number;
  header: string;
  lines: string[];
}

export interface ApplyResult {
  success: boolean;
  text?: string;
  error?: string;
}

export class DiffApplier {
  /** 将 hunk 列表应用到原始文本 */
  static apply(original: string, hunks: DiffHunk[]): ApplyResult {
    if (hunks.length === 0) {
      return { success: true, text: original };
    }

    const lines = original ? original.split('\n') : [];

    // 从后往前应用，避免行号偏移
    const sorted = [...hunks].sort((a, b) => b.oldStart - a.oldStart);

    for (const hunk of sorted) {
      // 构建替换内容：按 hunk lines 顺序处理
      const replacement: string[] = [];
      let oldLinesConsumed = 0;

      for (const line of hunk.lines) {
        if (line.startsWith('+')) {
          replacement.push(line.slice(1));
        } else if (line.startsWith('-')) {
          oldLinesConsumed++;
          // 不输出到 replacement
        } else if (line.startsWith(' ')) {
          replacement.push(line.slice(1));
          oldLinesConsumed++;
        }
      }

      // 如果没有 context/delete 行，使用 oldCount
      if (oldLinesConsumed === 0) {
        oldLinesConsumed = hunk.oldCount;
      }

      const startIdx = Math.max(0, hunk.oldStart - 1);
      lines.splice(startIdx, oldLinesConsumed, ...replacement);
    }

    return { success: true, text: lines.join('\n') };
  }

  /** 计算 hunk 列表的影响行范围 */
  static affectedRange(hunks: DiffHunk[]): { startLine: number; endLine: number } {
    if (hunks.length === 0) return { startLine: 0, endLine: 0 };

    let startLine = Infinity;
    let endLine = 0;

    for (const hunk of hunks) {
      startLine = Math.min(startLine, hunk.oldStart);
      endLine = Math.max(endLine, hunk.oldStart + hunk.oldCount);
    }

    return { startLine, endLine };
  }
}
