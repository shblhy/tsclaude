/**
 * 第3层：服务层 - 代码审查 Diff 收集器
 *
 * 对应 Claude Code 的 src/commands/review/
 *
 * 核心职责：
 * - 解析 review 目标（unstaged / staged / commit range）
 * - 收集 git diff 内容
 * - 格式化为 AI 代码审查 prompt
 */
import { execSync } from 'node:child_process';

export type ReviewTarget =
  | { type: 'unstaged' }
  | { type: 'staged' }
  | { type: 'all' }
  | { type: 'commit_range'; range: string };

export interface DiffResult {
  diff: string;
  summary: string;
  filesChanged: number;
  target: string;
}

/**
 * 解析用户输入的 review 目标
 */
export function parseReviewTarget(arg: string): ReviewTarget {
  const trimmed = arg.trim().toLowerCase();

  if (!trimmed) return { type: 'unstaged' };
  if (trimmed === 'staged' || trimmed === '--staged') return { type: 'staged' };
  if (trimmed === 'all') return { type: 'all' };

  // 其他视为 commit range（HEAD~N, hash, branch..branch 等）
  return { type: 'commit_range', range: arg.trim() };
}

/**
 * 收集 git diff 用于代码审查
 */
export class ReviewDiffCollector {
  constructor(private cwd: string) {}

  /** 检查是否在 git 仓库中 */
  isGitRepo(): boolean {
    try {
      execSync('git rev-parse --git-dir', {
        cwd: this.cwd,
        stdio: 'pipe',
      });
      return true;
    } catch {
      return false;
    }
  }

  /** 收集指定目标的 diff */
  collectDiff(target: ReviewTarget): DiffResult | null {
    if (!this.isGitRepo()) return null;

    try {
      let diffCmd: string;
      let targetDesc: string;

      switch (target.type) {
        case 'unstaged':
          diffCmd = 'git diff';
          targetDesc = 'unstaged changes';
          break;
        case 'staged':
          diffCmd = 'git diff --staged';
          targetDesc = 'staged changes';
          break;
        case 'all':
          diffCmd = 'git diff HEAD';
          targetDesc = 'all uncommitted changes';
          break;
        case 'commit_range':
          diffCmd = `git diff ${target.range}`;
          targetDesc = `changes from ${target.range}`;
          break;
      }

      const diff = execSync(diffCmd, {
        cwd: this.cwd,
        encoding: 'utf-8',
        stdio: ['pipe', 'pipe', 'pipe'],
        maxBuffer: 1024 * 1024 * 10, // 10MB
      }).trim();

      // 获取摘要统计
      const statCmd = `${diffCmd} --stat`;
      const stat = execSync(statCmd, {
        cwd: this.cwd,
        encoding: 'utf-8',
        stdio: ['pipe', 'pipe', 'pipe'],
      }).trim();

      const statLines = stat.split('\n');
      const summary = statLines.length > 0 ? statLines[statLines.length - 1] : '';
      const filesChanged = statLines.length > 1 ? statLines.length - 1 : 0;

      return {
        diff,
        summary,
        filesChanged,
        target: targetDesc,
      };
    } catch {
      return null;
    }
  }

  /** 格式化为 AI 代码审查 prompt */
  formatReviewPrompt(result: DiffResult): string {
    const lines: string[] = [];
    lines.push(`请对以下代码变更进行代码审查（${result.target}）：`);
    lines.push('');
    lines.push(`变更统计: ${result.summary}`);
    lines.push(`文件数: ${result.filesChanged}`);
    lines.push('');
    lines.push('审查要点：');
    lines.push('1. 潜在 bug 和逻辑错误');
    lines.push('2. 安全性问题（XSS、注入、敏感信息泄露等）');
    lines.push('3. 性能问题');
    lines.push('4. 代码风格和可读性');
    lines.push('5. 边界条件和错误处理');
    lines.push('');
    lines.push('```diff');
    lines.push(result.diff);
    lines.push('```');
    return lines.join('\n');
  }
}
