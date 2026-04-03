/**
 * GitDiffParser - Git Diff 解析器
 *
 * 解析 git diff 输出，提取变更文件列表、添加/删除行数、
 * 生成变更摘要统计。
 */
export interface DiffFile {
  path: string;
  additions: number;
  deletions: number;
}

export interface DiffSummary {
  fileCount: number;
  totalAdditions: number;
  totalDeletions: number;
}

export class GitDiffParser {
  parse(diff: string): DiffFile[] {
    if (!diff.trim()) return [];

    const files: DiffFile[] = [];
    const fileBlocks = diff.split(/^diff --git /m).filter(Boolean);

    for (const block of fileBlocks) {
      // Extract file path from +++ line
      const pathMatch = block.match(/^\+\+\+ b\/(.+)$/m);
      if (!pathMatch) continue;

      const path = pathMatch[1].trim();
      let additions = 0;
      let deletions = 0;

      const lines = block.split('\n');
      for (const line of lines) {
        if (line.startsWith('+') && !line.startsWith('+++')) additions++;
        else if (line.startsWith('-') && !line.startsWith('---')) deletions++;
      }

      files.push({ path, additions, deletions });
    }

    return files;
  }

  getSummary(diff: string): DiffSummary {
    const files = this.parse(diff);
    return {
      fileCount: files.length,
      totalAdditions: files.reduce((s, f) => s + f.additions, 0),
      totalDeletions: files.reduce((s, f) => s + f.deletions, 0),
    };
  }

  getChangedFiles(diff: string): string[] {
    return this.parse(diff).map(f => f.path);
  }
}
