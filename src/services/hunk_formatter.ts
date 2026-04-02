/**
 * Hunk 格式化器
 *
 * 将 StructuredPatchHunk 格式化为标准 unified diff 格式。
 * 兼容 diff 库的输出，支持：
 * - 标准 unified diff 格式（@@ -oldStart,oldLines +newStart,newLines @@）
 * - 紧凑格式（只显示变更行）
 * - 统计信息（additions / deletions / contextLines）
 * - 文件头（--- / +++）
 */

/** Hunk 结构（兼容 diff 库的 StructuredPatchHunk） */
export interface StructuredPatchHunk {
  oldStart: number;
  oldLines: number;
  newStart: number;
  newLines: number;
  lines: string[];
}

/** Hunk 统计 */
export interface HunkStats {
  additions: number;
  deletions: number;
  contextLines: number;
}

export class HunkFormatter {
  /** 格式化 hunks 为标准 unified diff */
  static format(hunks: StructuredPatchHunk[]): string {
    if (hunks.length === 0) return '';

    const lines: string[] = [];
    for (const hunk of hunks) {
      lines.push(`@@ -${hunk.oldStart},${hunk.oldLines} +${hunk.newStart},${hunk.newLines} @@`);
      lines.push(...hunk.lines);
    }
    return lines.join('\n');
  }

  /** 紧凑格式（只显示变更行） */
  static formatCompact(hunks: StructuredPatchHunk[]): string {
    const lines: string[] = [];
    for (const hunk of hunks) {
      for (const line of hunk.lines) {
        if (line.startsWith('+') || line.startsWith('-')) {
          lines.push(line);
        }
      }
    }
    return lines.join('\n');
  }

  /** 统计 hunks 中的变更 */
  static stats(hunks: StructuredPatchHunk[]): HunkStats {
    let additions = 0;
    let deletions = 0;
    let contextLines = 0;

    for (const hunk of hunks) {
      for (const line of hunk.lines) {
        if (line.startsWith('+')) additions++;
        else if (line.startsWith('-')) deletions++;
        else if (line.startsWith(' ')) contextLines++;
      }
    }

    return { additions, deletions, contextLines };
  }

  /** 格式化为带文件头的完整 diff */
  static formatWithHeader(hunks: StructuredPatchHunk[], filePath: string): string {
    const lines: string[] = [
      `--- ${filePath}`,
      `+++ ${filePath}`,
      ...HunkFormatter.format(hunks).split('\n'),
    ];
    return lines.join('\n');
  }
}
