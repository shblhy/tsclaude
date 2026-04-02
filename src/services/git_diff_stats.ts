/**
 * 第3层：服务层 - Git Diff 统计追踪
 *
 * 对应 Claude Code 的 gitDiff.ts / gitOperationTracking.ts
 *
 * 核心职责：
 * - 追踪会话中修改的文件及其行数变更
 * - 解析 git diff --stat 输出
 * - 获取当前仓库的 diff 摘要
 * - 在 /status 和退出时显示变更统计
 */
import { execSync } from 'node:child_process';

export interface FileDiffStat {
  insertions: number;
  deletions: number;
}

export interface DiffSummary {
  /** unstaged 新增行数 */
  unstagedInsertions: number;
  /** unstaged 删除行数 */
  unstagedDeletions: number;
  /** staged 新增行数 */
  stagedInsertions: number;
  /** staged 删除行数 */
  stagedDeletions: number;
  /** 未追踪文件列表 */
  untrackedFiles: string[];
  /** 当前分支 */
  branch: string;
}

/**
 * 解析 `git diff --stat` 最后一行的汇总输出
 *
 * 示例：
 *   " 3 files changed, 10 insertions(+), 5 deletions(-)"
 *   " 1 file changed, 2 insertions(+)"
 */
export function parseGitDiffStat(line: string): {
  filesChanged: number;
  insertions: number;
  deletions: number;
} {
  const filesMatch = line.match(/(\d+)\s+files?\s+changed/);
  const insertMatch = line.match(/(\d+)\s+insertions?\(\+\)/);
  const deleteMatch = line.match(/(\d+)\s+deletions?\(-\)/);

  return {
    filesChanged: filesMatch ? parseInt(filesMatch[1], 10) : 0,
    insertions: insertMatch ? parseInt(insertMatch[1], 10) : 0,
    deletions: deleteMatch ? parseInt(deleteMatch[1], 10) : 0,
  };
}

/**
 * 获取 git 仓库当前的 diff 摘要
 */
export function getGitDiffSummary(cwd: string): DiffSummary | null {
  try {
    execSync('git rev-parse --git-dir', { cwd, stdio: 'pipe' });
  } catch {
    return null;
  }

  let branch = 'unknown';
  try {
    branch = execSync('git rev-parse --abbrev-ref HEAD', {
      cwd,
      encoding: 'utf-8',
      stdio: ['pipe', 'pipe', 'pipe'],
    }).trim() || 'HEAD';
  } catch { /* ignore */ }

  // unstaged 变更
  let unstagedInsertions = 0;
  let unstagedDeletions = 0;
  try {
    const unstagedStat = execSync('git diff --stat', {
      cwd,
      encoding: 'utf-8',
      stdio: ['pipe', 'pipe', 'pipe'],
    }).trim();
    if (unstagedStat) {
      const lines = unstagedStat.split('\n');
      const summary = lines[lines.length - 1];
      const parsed = parseGitDiffStat(summary);
      unstagedInsertions = parsed.insertions;
      unstagedDeletions = parsed.deletions;
    }
  } catch { /* ignore */ }

  // staged 变更
  let stagedInsertions = 0;
  let stagedDeletions = 0;
  try {
    const stagedStat = execSync('git diff --staged --stat', {
      cwd,
      encoding: 'utf-8',
      stdio: ['pipe', 'pipe', 'pipe'],
    }).trim();
    if (stagedStat) {
      const lines = stagedStat.split('\n');
      const summary = lines[lines.length - 1];
      const parsed = parseGitDiffStat(summary);
      stagedInsertions = parsed.insertions;
      stagedDeletions = parsed.deletions;
    }
  } catch { /* ignore */ }

  // 未追踪文件
  let untrackedFiles: string[] = [];
  try {
    const untracked = execSync('git ls-files --others --exclude-standard', {
      cwd,
      encoding: 'utf-8',
      stdio: ['pipe', 'pipe', 'pipe'],
    }).trim();
    if (untracked) {
      untrackedFiles = untracked.split('\n').filter(Boolean);
    }
  } catch { /* ignore */ }

  return {
    unstagedInsertions,
    unstagedDeletions,
    stagedInsertions,
    stagedDeletions,
    untrackedFiles,
    branch,
  };
}

/**
 * 会话级变更统计追踪器
 * 记录整个会话中工具修改的文件和行数变更
 */
export class GitDiffStats {
  private fileStats = new Map<string, FileDiffStat>();

  /** 记录文件变更 */
  recordFileChange(filePath: string, insertions: number, deletions: number): void {
    const existing = this.fileStats.get(filePath);
    if (existing) {
      existing.insertions += insertions;
      existing.deletions += deletions;
    } else {
      this.fileStats.set(filePath, { insertions, deletions });
    }
  }

  /** 获取所有变更文件路径 */
  getChangedFiles(): string[] {
    return [...this.fileStats.keys()];
  }

  /** 获取单个文件的统计 */
  getFileStats(filePath: string): FileDiffStat | undefined {
    return this.fileStats.get(filePath);
  }

  /** 总新增行数 */
  getTotalInsertions(): number {
    let total = 0;
    for (const stat of this.fileStats.values()) total += stat.insertions;
    return total;
  }

  /** 总删除行数 */
  getTotalDeletions(): number {
    let total = 0;
    for (const stat of this.fileStats.values()) total += stat.deletions;
    return total;
  }

  /** 总变更行数 */
  getTotalChanges(): number {
    return this.getTotalInsertions() + this.getTotalDeletions();
  }

  /** 格式化摘要 */
  formatSummary(): string {
    const files = this.getChangedFiles();
    if (files.length === 0) return '无文件变更';

    const ins = this.getTotalInsertions();
    const del = this.getTotalDeletions();
    const parts = [`${files.length} 个文件变更`];
    if (ins > 0) parts.push(`+${ins}`);
    if (del > 0) parts.push(`-${del}`);
    return parts.join(', ');
  }

  /** 重置统计 */
  reset(): void {
    this.fileStats.clear();
  }
}
