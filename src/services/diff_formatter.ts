/**
 * 第3层：业务逻辑层 - 差异格式化器
 *
 * 将新旧文本的差异格式化为人类可读的格式：
 * - 统一差异格式（类似 git diff）
 * - 行级差异检测
 * - 添加/删除统计
 * - 紧凑格式和摘要格式
 */

/** 差异统计 */
export interface DiffStats {
  additions: number;
  deletions: number;
  unchanged: number;
}

/** 差异行 */
interface DiffLine {
  type: 'add' | 'del' | 'same';
  content: string;
}

export class DiffFormatter {
  /** 生成统一差异格式 */
  static format(oldStr: string, newStr: string): string {
    if (oldStr === newStr) return '(无变化)';

    const diff = computeLineDiff(oldStr, newStr);
    const lines: string[] = [];

    for (const d of diff) {
      switch (d.type) {
        case 'del':
          lines.push(`- ${d.content}`);
          break;
        case 'add':
          lines.push(`+ ${d.content}`);
          break;
        case 'same':
          lines.push(`  ${d.content}`);
          break;
      }
    }

    return lines.join('\n');
  }

  /** 紧凑格式（只显示变化的行） */
  static formatCompact(oldStr: string, newStr: string): string {
    if (oldStr === newStr) return '(无变化)';

    const diff = computeLineDiff(oldStr, newStr);
    const lines: string[] = [];

    for (const d of diff) {
      if (d.type === 'del') {
        lines.push(`- ${d.content}`);
      } else if (d.type === 'add') {
        lines.push(`+ ${d.content}`);
      }
    }

    return lines.join('\n');
  }

  /** 统计差异 */
  static stats(oldStr: string, newStr: string): DiffStats {
    if (oldStr === newStr) {
      const lineCount = oldStr.split('\n').length;
      return { additions: 0, deletions: 0, unchanged: lineCount };
    }

    const diff = computeLineDiff(oldStr, newStr);
    let additions = 0;
    let deletions = 0;
    let unchanged = 0;

    for (const d of diff) {
      switch (d.type) {
        case 'add': additions++; break;
        case 'del': deletions++; break;
        case 'same': unchanged++; break;
      }
    }

    return { additions, deletions, unchanged };
  }

  /** 摘要格式 */
  static formatSummary(oldStr: string, newStr: string): string {
    const s = this.stats(oldStr, newStr);
    const parts: string[] = [];
    if (s.additions > 0) parts.push(`+${s.additions} 添加`);
    if (s.deletions > 0) parts.push(`-${s.deletions} 删除`);
    if (s.additions === 0 && s.deletions === 0) parts.push('无变化');
    return parts.join(', ');
  }
}

/**
 * 简单的行级 diff 算法（基于 LCS）
 *
 * 对于短文本用 O(n*m) DP，对于长文本用贪心 Myers-like 近似
 */
function computeLineDiff(oldStr: string, newStr: string): DiffLine[] {
  const oldLines = splitLines(oldStr);
  const newLines = splitLines(newStr);

  // 短文本用精确 DP
  if (oldLines.length * newLines.length < 100000) {
    return dpDiff(oldLines, newLines);
  }

  // 长文本用简单的行匹配
  return greedyDiff(oldLines, newLines);
}

function splitLines(text: string): string[] {
  if (!text) return [];
  const lines = text.split('\n');
  // 移除末尾空行
  if (lines.length > 0 && lines[lines.length - 1] === '') {
    lines.pop();
  }
  return lines;
}

/** 基于 DP 的精确 LCS diff */
function dpDiff(oldLines: string[], newLines: string[]): DiffLine[] {
  const m = oldLines.length;
  const n = newLines.length;

  // 构建 LCS 表
  const dp: number[][] = Array.from({ length: m + 1 }, () => Array(n + 1).fill(0));
  for (let i = 1; i <= m; i++) {
    for (let j = 1; j <= n; j++) {
      if (oldLines[i - 1] === newLines[j - 1]) {
        dp[i][j] = dp[i - 1][j - 1] + 1;
      } else {
        dp[i][j] = Math.max(dp[i - 1][j], dp[i][j - 1]);
      }
    }
  }

  // 回溯生成 diff
  const result: DiffLine[] = [];
  let i = m, j = n;
  const stack: DiffLine[] = [];

  while (i > 0 || j > 0) {
    if (i > 0 && j > 0 && oldLines[i - 1] === newLines[j - 1]) {
      stack.push({ type: 'same', content: oldLines[i - 1] });
      i--; j--;
    } else if (j > 0 && (i === 0 || dp[i][j - 1] >= dp[i - 1][j])) {
      stack.push({ type: 'add', content: newLines[j - 1] });
      j--;
    } else {
      stack.push({ type: 'del', content: oldLines[i - 1] });
      i--;
    }
  }

  stack.reverse();
  return stack;
}

/** 贪心行匹配（近似 diff，用于大文件） */
function greedyDiff(oldLines: string[], newLines: string[]): DiffLine[] {
  const result: DiffLine[] = [];
  const newSet = new Set(newLines);
  const oldSet = new Set(oldLines);

  let oi = 0, ni = 0;

  while (oi < oldLines.length && ni < newLines.length) {
    if (oldLines[oi] === newLines[ni]) {
      result.push({ type: 'same', content: oldLines[oi] });
      oi++; ni++;
    } else if (!newSet.has(oldLines[oi])) {
      result.push({ type: 'del', content: oldLines[oi] });
      oi++;
    } else if (!oldSet.has(newLines[ni])) {
      result.push({ type: 'add', content: newLines[ni] });
      ni++;
    } else {
      result.push({ type: 'del', content: oldLines[oi] });
      oi++;
    }
  }

  while (oi < oldLines.length) {
    result.push({ type: 'del', content: oldLines[oi++] });
  }
  while (ni < newLines.length) {
    result.push({ type: 'add', content: newLines[ni++] });
  }

  return result;
}
