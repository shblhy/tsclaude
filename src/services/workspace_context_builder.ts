/**
 * WorkspaceContextBuilder - 工作区上下文构建器
 *
 * 对应 Claude Code 的工作区状态收集逻辑（cwd、git 信息等）
 * 构建系统提示词中的工作区上下文段落
 *
 * 特性：
 * - 获取当前工作目录
 * - 检测 git 仓库状态
 * - 获取当前分支名和仓库根目录
 * - 生成提示词友好的文本格式
 */
import { execSync } from 'node:child_process';

/** 工作区上下文 */
export interface WorkspaceContext {
  /** 当前工作目录 */
  cwd: string;
  /** 是否在 git 仓库中 */
  isGitRepo: boolean;
  /** 当前 git 分支（非 git 仓库为 null） */
  gitBranch: string | null;
  /** git 仓库根目录（非 git 仓库为 null） */
  gitRoot: string | null;
  /** 格式化为提示词字符串 */
  toPromptString(): string;
}

export class WorkspaceContextBuilder {
  private readonly cwd: string;

  constructor(cwd?: string) {
    this.cwd = cwd ?? process.cwd();
  }

  /**
   * 获取工作目录
   */
  getCwd(): string {
    return this.cwd;
  }

  /**
   * 检测是否在 git 仓库中
   */
  isGitRepo(): boolean {
    try {
      execSync('git rev-parse --git-dir', { cwd: this.cwd, stdio: 'pipe' });
      return true;
    } catch {
      return false;
    }
  }

  /**
   * 获取当前 git 分支名
   * 非 git 仓库返回 null
   */
  getGitBranch(): string | null {
    try {
      const result = execSync('git rev-parse --abbrev-ref HEAD', {
        cwd: this.cwd,
        stdio: 'pipe',
        encoding: 'utf-8',
      });
      return result.toString().trim();
    } catch {
      return null;
    }
  }

  /**
   * 获取 git 仓库根目录
   * 非 git 仓库返回 null
   */
  getGitRoot(): string | null {
    try {
      const result = execSync('git rev-parse --show-toplevel', {
        cwd: this.cwd,
        stdio: 'pipe',
        encoding: 'utf-8',
      });
      return result.toString().trim();
    } catch {
      return null;
    }
  }

  /**
   * 构建完整的工作区上下文
   */
  build(): WorkspaceContext {
    const cwd = this.cwd;
    const isGitRepo = this.isGitRepo();
    const gitBranch = isGitRepo ? this.getGitBranch() : null;
    const gitRoot = isGitRepo ? this.getGitRoot() : null;

    return {
      cwd,
      isGitRepo,
      gitBranch,
      gitRoot,
      toPromptString(): string {
        const lines: string[] = [`Current working directory: ${cwd}`];
        if (isGitRepo) {
          if (gitRoot) lines.push(`Git repository root: ${gitRoot}`);
          if (gitBranch) lines.push(`Current git branch: ${gitBranch}`);
        } else {
          lines.push('Not a git repository');
        }
        return lines.join('\n');
      },
    };
  }
}
