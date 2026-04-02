/**
 * 内联差异查看器
 *
 * 将两段文本的差异格式化为可读的行级对比输出。
 * 零依赖实现，支持：
 * - 行级 LCS diff（最长公共子序列）
 * - added / removed / equal 行分类
 * - 行号记录（oldLineNo / newLineNo）
 * - 统计信息（addedLines / removedLines / equalLines）
 * - DiffViewer.format() 带 +/- 前缀的格式化输出
 * - contextLines 选项（只显示变更附近 N 行，其余省略）
 */

/** 差异行类型 */
export type DiffLineType = 'equal' | 'added' | 'removed';

/** 单行差异 */
export interface DiffLine {
  /** 行类型 */
  type: DiffLineType;
  /** 行内容（不含换行符） */
  content: string;
  /** 旧文件行号（1-based，equal/removed 有值） */
  oldLineNo?: number;
  /** 新文件行号（1-based，equal/added 有值） */
  newLineNo?: number;
}

/** diff 统计 */
export interface DiffStats {
  addedLines: number;
  removedLines: number;
  equalLines: number;
}

/** 行级 diff 结果 */
export interface LineDiff {
  lines: DiffLine[];
  stats: DiffStats;
}

/** DiffViewer 选项 */
export interface DiffViewerOptions {
  /** 变更行上下文行数，默认 3；设为 Infinity 显示全部 */
  contextLines?: number;
  /** 是否显示行号，默认 false */
  showLineNumbers?: boolean;
}

// ─── LCS diff 核心 ──────────────────────────────────────────────────

/**
 * 计算两个字符串数组的 LCS 矩阵（Myers 简化版：空间优化 DP）
 */
function lcsMatrix(a: string[], b: string[]): number[][] {
  const m = a.length;
  const n = b.length;
  // dp[i][j] = LCS length of a[0..i-1] and b[0..j-1]
  const dp: number[][] = Array.from({ length: m + 1 }, () => new Array(n + 1).fill(0));

  for (let i = 1; i <= m; i++) {
    for (let j = 1; j <= n; j++) {
      if (a[i - 1] === b[j - 1]) {
        dp[i][j] = dp[i - 1][j - 1] + 1;
      } else {
        dp[i][j] = Math.max(dp[i - 1][j], dp[i][j - 1]);
      }
    }
  }

  return dp;
}

/**
 * 回溯 LCS 矩阵，生成 diff 行序列
 */
function backtrack(
  dp: number[][],
  a: string[],
  b: string[],
  i: number,
  j: number,
  result: DiffLine[],
  oldLineNo: { v: number },
  newLineNo: { v: number },
): void {
  if (i === 0 && j === 0) return;

  if (i === 0) {
    backtrack(dp, a, b, i, j - 1, result, oldLineNo, newLineNo);
    result.push({ type: 'added', content: b[j - 1], newLineNo: newLineNo.v++ });
  } else if (j === 0) {
    backtrack(dp, a, b, i - 1, j, result, oldLineNo, newLineNo);
    result.push({ type: 'removed', content: a[i - 1], oldLineNo: oldLineNo.v++ });
  } else if (a[i - 1] === b[j - 1]) {
    backtrack(dp, a, b, i - 1, j - 1, result, oldLineNo, newLineNo);
    result.push({
      type: 'equal',
      content: a[i - 1],
      oldLineNo: oldLineNo.v++,
      newLineNo: newLineNo.v++,
    });
  } else if (dp[i - 1][j] >= dp[i][j - 1]) {
    backtrack(dp, a, b, i - 1, j, result, oldLineNo, newLineNo);
    result.push({ type: 'removed', content: a[i - 1], oldLineNo: oldLineNo.v++ });
  } else {
    backtrack(dp, a, b, i, j - 1, result, oldLineNo, newLineNo);
    result.push({ type: 'added', content: b[j - 1], newLineNo: newLineNo.v++ });
  }
}

/**
 * 计算两段文本的行级 diff
 */
export function computeLineDiff(oldText: string, newText: string): LineDiff {
  const oldLines = oldText === '' ? [] : oldText.split('\n');
  const newLines = newText === '' ? [] : newText.split('\n');

  const dp = lcsMatrix(oldLines, newLines);
  const lines: DiffLine[] = [];
  const oldLineNo = { v: 1 };
  const newLineNo = { v: 1 };

  backtrack(dp, oldLines, newLines, oldLines.length, newLines.length, lines, oldLineNo, newLineNo);

  const stats: DiffStats = {
    addedLines: lines.filter(l => l.type === 'added').length,
    removedLines: lines.filter(l => l.type === 'removed').length,
    equalLines: lines.filter(l => l.type === 'equal').length,
  };

  return { lines, stats };
}

// ─── DiffViewer ──────────────────────────────────────────────────────

/**
 * 内联差异查看器
 */
export class DiffViewer {
  private contextLines: number;
  private showLineNumbers: boolean;

  constructor(options: DiffViewerOptions = {}) {
    this.contextLines = options.contextLines ?? 3;
    this.showLineNumbers = options.showLineNumbers ?? false;
  }

  /**
   * 格式化两段文本的 diff 为可读字符串
   */
  format(oldText: string, newText: string): string {
    const { lines } = computeLineDiff(oldText, newText);
    return this._render(lines);
  }

  private _render(lines: DiffLine[]): string {
    // 确定哪些行需要显示（变更行 ± contextLines）
    const toShow = new Set<number>();
    const ctx = this.contextLines;

    for (let i = 0; i < lines.length; i++) {
      if (lines[i].type !== 'equal') {
        for (let c = Math.max(0, i - ctx); c <= Math.min(lines.length - 1, i + ctx); c++) {
          toShow.add(c);
        }
      }
    }

    // 如果没有任何变更，显示全部 equal 行（有限制时显示前 contextLines 行）
    if (toShow.size === 0) {
      const limit = Math.min(lines.length, this.contextLines);
      for (let i = 0; i < limit; i++) toShow.add(i);
    }

    const output: string[] = [];
    let prevIdx = -1;

    for (let i = 0; i < lines.length; i++) {
      if (!toShow.has(i)) continue;

      // 省略提示
      if (prevIdx >= 0 && i - prevIdx > 1) {
        output.push(`@@ ... ${i - prevIdx - 1} 行省略 ...`);
      }

      const line = lines[i];
      const prefix = line.type === 'added' ? '+' : line.type === 'removed' ? '-' : ' ';
      let lineStr = `${prefix} ${line.content}`;

      if (this.showLineNumbers) {
        const oldNo = line.oldLineNo !== undefined ? String(line.oldLineNo).padStart(4) : '    ';
        const newNo = line.newLineNo !== undefined ? String(line.newLineNo).padStart(4) : '    ';
        lineStr = `${oldNo} ${newNo} ${lineStr}`;
      }

      output.push(lineStr);
      prevIdx = i;
    }

    return output.join('\n');
  }
}
