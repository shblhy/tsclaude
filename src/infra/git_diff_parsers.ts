/**
 * 第1层：基础设施层 - Git Diff 统计解析器 + BOM 去除
 *
 * 对应 Claude Code 的 gitDiff.ts (parseGitNumstat, parseShortstat)
 * 和 jsonRead.ts (stripBOM)
 *
 * 核心职责：
 * - 解析 git diff --numstat 输出为文件级统计
 * - 解析 git diff --shortstat 输出为总体统计
 * - UTF-8 BOM 去除（PowerShell 等生成的文件）
 */

// ── 类型定义 ──

export type GitDiffStats = {
  filesCount: number;
  linesAdded: number;
  linesRemoved: number;
};

export type PerFileStats = {
  added: number;
  removed: number;
  isBinary: boolean;
  isUntracked?: boolean;
};

export type NumstatResult = {
  stats: GitDiffStats;
  perFileStats: Map<string, PerFileStats>;
};

// perFileStats 最多存储的文件数
const MAX_FILES = 50;

/**
 * 解析 git diff --numstat 输出
 * 格式：<added>\t<removed>\t<filename>
 * 二进制文件用 '-' 表示计数
 * perFileStats 最多存储 MAX_FILES 个条目
 */
export function parseGitNumstat(stdout: string): NumstatResult {
  const lines = stdout.trim().split('\n').filter(Boolean);
  let added = 0;
  let removed = 0;
  let validFileCount = 0;
  const perFileStats = new Map<string, PerFileStats>();

  for (const line of lines) {
    const parts = line.split('\t');
    // 合法的 numstat 行有至少 3 个 tab 分隔部分
    if (parts.length < 3) continue;

    validFileCount++;
    const addStr = parts[0];
    const remStr = parts[1];
    const filePath = parts.slice(2).join('\t'); // 文件名可能含 tab
    const isBinary = addStr === '-' || remStr === '-';
    const fileAdded = isBinary ? 0 : parseInt(addStr ?? '0', 10) || 0;
    const fileRemoved = isBinary ? 0 : parseInt(remStr ?? '0', 10) || 0;

    added += fileAdded;
    removed += fileRemoved;

    // 只存储前 MAX_FILES 条
    if (perFileStats.size < MAX_FILES) {
      perFileStats.set(filePath, {
        added: fileAdded,
        removed: fileRemoved,
        isBinary,
      });
    }
  }

  return {
    stats: {
      filesCount: validFileCount,
      linesAdded: added,
      linesRemoved: removed,
    },
    perFileStats,
  };
}

/**
 * 解析 git diff --shortstat 输出
 * 格式：" N files changed, N insertions(+), N deletions(-)"
 * O(1) 内存，适合快速探测
 */
export function parseShortstat(stdout: string): GitDiffStats | null {
  const match = stdout.match(
    /(\d+)\s+files?\s+changed(?:,\s+(\d+)\s+insertions?\(\+\))?(?:,\s+(\d+)\s+deletions?\(-\))?/,
  );
  if (!match) return null;
  return {
    filesCount: parseInt(match[1] ?? '0', 10),
    linesAdded: parseInt(match[2] ?? '0', 10),
    linesRemoved: parseInt(match[3] ?? '0', 10),
  };
}

// ── BOM 去除 ──

const UTF8_BOM = '\uFEFF';

/**
 * 去除 UTF-8 BOM (U+FEFF)
 * PowerShell 5.x 默认生成带 BOM 的 UTF-8 文件
 * 不去除的话 JSON.parse 会报 "Unexpected token"
 */
export function stripBOM(content: string): string {
  return content.startsWith(UTF8_BOM) ? content.slice(1) : content;
}
