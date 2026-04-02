/**
 * 第2层：服务层 - Git Diff 解析器
 *
 * 解析 unified diff 格式输出：
 * - 文件列表提取
 * - Hunk 解析（行号、内容）
 * - 新增/删除文件检测
 * - 统计（添加行、删除行、文件数）
 * - 格式化 diffstat 输出
 */

export interface DiffHunk {
  oldStart: number;
  oldCount: number;
  newStart: number;
  newCount: number;
  header: string;
  lines: string[];
}

export interface DiffFile {
  path: string;
  hunks: DiffHunk[];
  additions: number;
  deletions: number;
  isNew: boolean;
  isDeleted: boolean;
}

export interface DiffStats {
  filesChanged: number;
  totalAdditions: number;
  totalDeletions: number;
}

export class GitDiffParser {
  /** 解析 unified diff 输出 */
  static parse(diff: string): DiffFile[] {
    if (!diff.trim()) return [];

    const files: DiffFile[] = [];
    const lines = diff.split('\n');
    let currentFile: DiffFile | undefined;
    let currentHunk: DiffHunk | undefined;

    for (let i = 0; i < lines.length; i++) {
      const line = lines[i];

      // 新文件开始
      if (line.startsWith('diff --git ')) {
        // 保存上一个 hunk
        if (currentHunk && currentFile) {
          currentFile.hunks.push(currentHunk);
          currentHunk = undefined;
        }

        // 提取路径：diff --git a/path b/path
        const match = line.match(/^diff --git a\/(.+) b\/(.+)$/);
        const path = match ? match[2] : '';

        currentFile = {
          path,
          hunks: [],
          additions: 0,
          deletions: 0,
          isNew: false,
          isDeleted: false,
        };
        files.push(currentFile);
        continue;
      }

      if (!currentFile) continue;

      // 新文件标记
      if (line.startsWith('new file mode')) {
        currentFile.isNew = true;
        continue;
      }

      // 删除文件标记
      if (line.startsWith('deleted file mode')) {
        currentFile.isDeleted = true;
        continue;
      }

      // 跳过 index、---、+++ 行
      if (line.startsWith('index ') || line.startsWith('--- ') || line.startsWith('+++ ')) {
        continue;
      }

      // Hunk 头部
      const hunkMatch = line.match(/^@@ -(\d+)(?:,(\d+))? \+(\d+)(?:,(\d+))? @@(.*)$/);
      if (hunkMatch) {
        // 保存上一个 hunk
        if (currentHunk) {
          currentFile.hunks.push(currentHunk);
        }

        currentHunk = {
          oldStart: parseInt(hunkMatch[1], 10),
          oldCount: hunkMatch[2] !== undefined ? parseInt(hunkMatch[2], 10) : 1,
          newStart: parseInt(hunkMatch[3], 10),
          newCount: hunkMatch[4] !== undefined ? parseInt(hunkMatch[4], 10) : 1,
          header: hunkMatch[5].trim(),
          lines: [],
        };
        continue;
      }

      // Hunk 内容行
      if (currentHunk) {
        if (line.startsWith('+')) {
          currentFile.additions++;
          currentHunk.lines.push(line);
        } else if (line.startsWith('-')) {
          currentFile.deletions++;
          currentHunk.lines.push(line);
        } else if (line.startsWith(' ')) {
          currentHunk.lines.push(line);
        }
      }
    }

    // 保存最后一个 hunk
    if (currentHunk && currentFile) {
      currentFile.hunks.push(currentHunk);
    }

    return files;
  }

  /** 统计 */
  static stats(files: DiffFile[]): DiffStats {
    let totalAdditions = 0;
    let totalDeletions = 0;
    for (const file of files) {
      totalAdditions += file.additions;
      totalDeletions += file.deletions;
    }
    return {
      filesChanged: files.length,
      totalAdditions,
      totalDeletions,
    };
  }

  /** 格式化 diffstat 输出 */
  static formatDiffStat(files: DiffFile[]): string {
    const lines: string[] = [];
    for (const file of files) {
      const changes = file.additions + file.deletions;
      const bar =
        '+'.repeat(file.additions) +
        '-'.repeat(file.deletions);
      lines.push(` ${file.path} | ${changes} ${bar}`);
    }
    const stats = this.stats(files);
    lines.push(
      ` ${stats.filesChanged} file${stats.filesChanged !== 1 ? 's' : ''} changed, ` +
      `${stats.totalAdditions} insertion${stats.totalAdditions !== 1 ? 's' : ''}(+), ` +
      `${stats.totalDeletions} deletion${stats.totalDeletions !== 1 ? 's' : ''}(-)`
    );
    return lines.join('\n');
  }
}
