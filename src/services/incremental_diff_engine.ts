/**
 * 第3层：业务逻辑层 - 增量差异引擎
 *
 * 基于 Myers diff 算法的最小化实现，将两段文本的逐行差异
 * 计算为结构化 DiffHunk 列表，支持上下文行、统一 diff 输出。
 *
 * 对应 Claude Code 中 diffApplier.ts / patchGenerator.ts 的 diff 计算逻辑。
 */

export const enum DiffLineKind {
  Context = 'context',
  Added = 'added',
  Removed = 'removed',
}

export interface DiffLine {
  kind: DiffLineKind;
  text: string;
  /** 在原始文件中的 1-indexed 行号（Context/Removed 有效） */
  oldLine?: number;
  /** 在新文件中的 1-indexed 行号（Context/Added 有效） */
  newLine?: number;
}

export interface DiffHunk {
  /** 原始文件起始行（1-indexed） */
  oldStart: number;
  /** 新文件起始行（1-indexed） */
  newStart: number;
  lines: DiffLine[];
}

interface DiffEngineOptions {
  contextLines?: number;
}

interface DiffStats {
  addedLines: number;
  removedLines: number;
}

export class IncrementalDiffEngine {
  private readonly contextLines: number;

  constructor(options: DiffEngineOptions = {}) {
    this.contextLines = options.contextLines ?? 3;
  }

  /** 计算 oldText 和 newText 之间的逐行差异，返回 hunk 列表 */
  diff(oldText: string, newText: string): DiffHunk[] {
    const oldLines = this.splitLines(oldText);
    const newLines = this.splitLines(newText);

    // 计算 LCS 矩阵（Myers diff 简化版：动态规划方式）
    const lcs = this.computeLCS(oldLines, newLines);

    // 生成编辑序列
    type EditOp = { kind: 'keep' | 'remove' | 'add'; text: string; oldIdx: number; newIdx: number };
    const edits: EditOp[] = [];
    let i = oldLines.length, j = newLines.length;
    while (i > 0 || j > 0) {
      if (i > 0 && j > 0 && oldLines[i - 1] === newLines[j - 1] && lcs[i][j] === lcs[i - 1][j - 1] + 1) {
        edits.unshift({ kind: 'keep', text: oldLines[i - 1], oldIdx: i, newIdx: j });
        i--; j--;
      } else if (j > 0 && (i === 0 || lcs[i][j - 1] >= lcs[i - 1][j])) {
        edits.unshift({ kind: 'add', text: newLines[j - 1], oldIdx: i, newIdx: j });
        j--;
      } else {
        edits.unshift({ kind: 'remove', text: oldLines[i - 1], oldIdx: i, newIdx: j });
        i--;
      }
    }

    // 找出变更位置（edit indices）
    const changeIndices = new Set(
      edits.map((e, idx) => e.kind !== 'keep' ? idx : -1).filter((x) => x >= 0)
    );
    if (changeIndices.size === 0) return [];

    // 构建 hunk 区间（带 context）
    const ranges = this.buildRanges([...changeIndices], edits.length);

    // 组装 hunks
    const hunks: DiffHunk[] = [];
    for (const [start, end] of ranges) {
      const lines: DiffLine[] = [];
      let oldLine = edits.slice(0, start).filter((e) => e.kind !== 'add').length + 1;
      let newLine = edits.slice(0, start).filter((e) => e.kind !== 'remove').length + 1;
      const hunkOldStart = oldLine;
      const hunkNewStart = newLine;

      for (let k = start; k <= end; k++) {
        const e = edits[k];
        if (e.kind === 'keep') {
          lines.push({ kind: DiffLineKind.Context, text: e.text, oldLine, newLine });
          oldLine++; newLine++;
        } else if (e.kind === 'remove') {
          lines.push({ kind: DiffLineKind.Removed, text: e.text, oldLine });
          oldLine++;
        } else {
          lines.push({ kind: DiffLineKind.Added, text: e.text, newLine });
          newLine++;
        }
      }

      hunks.push({ oldStart: hunkOldStart, newStart: hunkNewStart, lines });
    }

    return hunks;
  }

  stats(hunks: DiffHunk[]): DiffStats {
    let addedLines = 0, removedLines = 0;
    for (const hunk of hunks) {
      for (const line of hunk.lines) {
        if (line.kind === DiffLineKind.Added) addedLines++;
        else if (line.kind === DiffLineKind.Removed) removedLines++;
      }
    }
    return { addedLines, removedLines };
  }

  toUnifiedDiff(hunks: DiffHunk[], oldFile: string, newFile: string): string {
    if (hunks.length === 0) return '';
    const lines: string[] = [`--- ${oldFile}`, `+++ ${newFile}`];
    for (const hunk of hunks) {
      const oldCount = hunk.lines.filter((l) => l.kind !== DiffLineKind.Added).length;
      const newCount = hunk.lines.filter((l) => l.kind !== DiffLineKind.Removed).length;
      lines.push(`@@ -${hunk.oldStart},${oldCount} +${hunk.newStart},${newCount} @@`);
      for (const line of hunk.lines) {
        if (line.kind === DiffLineKind.Added) lines.push(`+${line.text}`);
        else if (line.kind === DiffLineKind.Removed) lines.push(`-${line.text}`);
        else lines.push(` ${line.text}`);
      }
    }
    return lines.join('\n') + '\n';
  }

  private splitLines(text: string): string[] {
    const lines = text.split('\n');
    if (lines.length > 0 && lines[lines.length - 1] === '') lines.pop();
    return lines;
  }

  private computeLCS(a: string[], b: string[]): number[][] {
    const m = a.length, n = b.length;
    const dp = Array.from({ length: m + 1 }, () => new Array<number>(n + 1).fill(0));
    for (let i = 1; i <= m; i++) {
      for (let j = 1; j <= n; j++) {
        if (a[i - 1] === b[j - 1]) dp[i][j] = dp[i - 1][j - 1] + 1;
        else dp[i][j] = Math.max(dp[i - 1][j], dp[i][j - 1]);
      }
    }
    return dp;
  }

  private buildRanges(changeIndices: number[], total: number): [number, number][] {
    const ranges: [number, number][] = [];
    let start = Math.max(0, changeIndices[0] - this.contextLines);
    let end = Math.min(total - 1, changeIndices[0] + this.contextLines);

    for (let k = 1; k < changeIndices.length; k++) {
      const newStart = Math.max(0, changeIndices[k] - this.contextLines);
      if (newStart <= end + 1) {
        end = Math.min(total - 1, changeIndices[k] + this.contextLines);
      } else {
        ranges.push([start, end]);
        start = newStart;
        end = Math.min(total - 1, changeIndices[k] + this.contextLines);
      }
    }
    ranges.push([start, end]);
    return ranges;
  }
}
