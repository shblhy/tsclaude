/**
 * EnterWorktreeTool - 创建并进入 Git worktree
 *
 * 对应 Claude Code 的 EnterWorktreeTool
 * 创建隔离的 git worktree 用于并行开发
 */
import type { Tool, ToolResult } from './base.js';
import { promises as fs } from 'fs';
import { join } from 'path';
import { execSync } from 'child_process';

export interface EnterWorktreeInput {
  name?: string;
}

export interface EnterWorktreeOutput {
  success: boolean;
  worktreePath: string;
  worktreeBranch?: string;
  message: string;
}

export interface WorktreeSession {
  originalCwd: string;
  worktreePath: string;
  worktreeName: string;
  worktreeBranch?: string;
}

const VALID_WORKTREE_SLUG_SEGMENT = /^[a-zA-Z0-9._-]+$/;
const MAX_WORKTREE_SLUG_LENGTH = 64;

export class EnterWorktreeTool implements Tool {
  readonly name = 'EnterWorktree';
  readonly description = 'Creates an isolated git worktree and switches the session into it. Use this to work on different branches or features in parallel without affecting the main working directory.';

  readonly inputSchema = {
    type: 'object' as const,
    properties: {
      name: {
        type: 'string' as const,
        description: 'Optional name for the worktree. Each "/"-separated segment may contain only letters, digits, dots, underscores, and dashes; max 64 chars total. A random name is generated if not provided.',
      },
    },
  };

  private currentSession: WorktreeSession | null = null;

  constructor(private repoRoot: string) {}

  isReadOnly(): boolean {
    return false;
  }

  isConcurrencySafe(): boolean {
    return false;
  }

  /**
   * 验证 worktree 名称
   */
  private validateWorktreeSlug(slug: string): void {
    if (slug.length > MAX_WORKTREE_SLUG_LENGTH) {
      throw new Error(
        `Invalid worktree name: must be ${MAX_WORKTREE_SLUG_LENGTH} characters or fewer (got ${slug.length})`
      );
    }

    for (const segment of slug.split('/')) {
      if (segment === '.' || segment === '..') {
        throw new Error(
          `Invalid worktree name "${slug}": must not contain "." or ".." path segments`
        );
      }
      if (!VALID_WORKTREE_SLUG_SEGMENT.test(segment)) {
        throw new Error(
          `Invalid worktree name "${slug}": each "/"-separated segment must be non-empty and contain only letters, digits, dots, underscores, and dashes`
        );
      }
    }
  }

  /**
   * 生成随机 worktree 名称
   */
  private generateWorktreeName(): string {
    const timestamp = Date.now();
    const random = Math.random().toString(36).substring(2, 8);
    return `worktree-${timestamp}-${random}`;
  }

  /**
   * 获取当前分支名称
   */
  private getCurrentBranch(): string | undefined {
    try {
      const branch = execSync('git branch --show-current', {
        cwd: this.repoRoot,
        encoding: 'utf-8',
      }).trim();
      return branch || undefined;
    } catch {
      return undefined;
    }
  }

  async execute(input: Record<string, unknown>): Promise<ToolResult> {
    const { name } = input as EnterWorktreeInput;

    try {
      // 检查是否已在 worktree 中
      if (this.currentSession) {
        return {
          content: JSON.stringify({ error: 'Already in a worktree session' }),
          isError: true,
        };
      }

      // 生成或验证 worktree 名称
      const worktreeName = name || this.generateWorktreeName();
      this.validateWorktreeSlug(worktreeName);

      // 创建 worktree 目录
      const worktreesDir = join(this.repoRoot, '.claude', 'worktrees');
      await fs.mkdir(worktreesDir, { recursive: true });

      const worktreePath = join(worktreesDir, worktreeName);

      // 获取当前分支
      const currentBranch = this.getCurrentBranch();
      const branchName = `worktree/${worktreeName}`;

      // 创建 git worktree
      try {
        execSync(`git worktree add -b "${branchName}" "${worktreePath}"`, {
          cwd: this.repoRoot,
          stdio: 'pipe',
        });
      } catch (error) {
        return {
          content: JSON.stringify({ error: `Failed to create worktree: ${(error as Error).message}` }),
          isError: true,
        };
      }

      // 保存会话信息
      this.currentSession = {
        originalCwd: this.repoRoot,
        worktreePath,
        worktreeName,
        worktreeBranch: branchName,
      };

      const output: EnterWorktreeOutput = {
        success: true,
        worktreePath,
        worktreeBranch: branchName,
        message: `Created worktree at ${worktreePath} on branch ${branchName}. The session is now working in the worktree. Use ExitWorktree to leave.`,
      };

      return {
        content: JSON.stringify(output),
        isError: false,
      };
    } catch (error) {
      return {
        content: JSON.stringify({ error: (error as Error).message }),
        isError: true,
      };
    }
  }

  /**
   * 获取当前 worktree 会话
   */
  getCurrentSession(): WorktreeSession | null {
    return this.currentSession;
  }

  /**
   * 清除当前会话
   */
  clearSession(): void {
    this.currentSession = null;
  }
}
