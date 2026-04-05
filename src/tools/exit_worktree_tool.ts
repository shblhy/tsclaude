/**
 * ExitWorktreeTool - 退出并清理 Git worktree
 *
 * 对应 Claude Code 的 ExitWorktreeTool
 * 退出 worktree 并可选择保留或删除
 */
import type { Tool, ToolResult } from './base.js';
import { promises as fs } from 'fs';
import { execSync } from 'child_process';
import type { EnterWorktreeTool } from './enter_worktree_tool.js';

export interface ExitWorktreeInput {
  action: 'keep' | 'remove';
  discard_changes?: boolean;
}

export interface ExitWorktreeOutput {
  success: boolean;
  message: string;
  action: 'keep' | 'remove';
}

export class ExitWorktreeTool implements Tool {
  readonly name = 'ExitWorktree';
  readonly description = 'Exit a worktree session created by EnterWorktree and return to the original directory. Can keep or remove the worktree.';

  readonly inputSchema = {
    type: 'object' as const,
    properties: {
      action: {
        type: 'string' as const,
        enum: ['keep', 'remove'],
        description: '"keep" leaves the worktree and branch on disk; "remove" deletes both.',
      },
      discard_changes: {
        type: 'boolean' as const,
        description: 'Required true when action is "remove" and the worktree has uncommitted files or unmerged commits.',
      },
    },
    required: ['action' as const],
  };

  constructor(
    private repoRoot: string,
    private enterTool?: EnterWorktreeTool
  ) {}

  isReadOnly(): boolean {
    return false;
  }

  isConcurrencySafe(): boolean {
    return false;
  }

  /**
   * 检查 worktree 是否有未提交的更改
   */
  private hasUncommittedChanges(worktreePath: string): boolean {
    try {
      const status = execSync('git status --porcelain', {
        cwd: worktreePath,
        encoding: 'utf-8',
      });
      return status.trim().length > 0;
    } catch {
      return false;
    }
  }

  async execute(input: Record<string, unknown>): Promise<ToolResult> {
    const { action, discard_changes } = input as ExitWorktreeInput;

    try {
      // 检查是否在 worktree 会话中
      const session = this.enterTool?.getCurrentSession();
      if (!session) {
        return {
          content: JSON.stringify({ error: 'No active worktree session' }),
          isError: true,
        };
      }

      const { worktreePath, worktreeName } = session;

      if (action === 'remove') {
        // 检查未提交的更改
        if (!discard_changes && this.hasUncommittedChanges(worktreePath)) {
          return {
            content: JSON.stringify({
              error: 'Worktree has uncommitted changes. Set discard_changes to true to force removal.',
            }),
            isError: true,
          };
        }

        // 删除 worktree
        try {
          execSync(`git worktree remove "${worktreePath}" --force`, {
            cwd: this.repoRoot,
            stdio: 'pipe',
          });
        } catch (error) {
          // 如果 git worktree remove 失败，尝试手动删除
          try {
            await fs.rm(worktreePath, { recursive: true, force: true });
            // 清理 git worktree 列表
            execSync(`git worktree prune`, {
              cwd: this.repoRoot,
              stdio: 'pipe',
            });
          } catch (cleanupError) {
            return {
              content: JSON.stringify({
                error: `Failed to remove worktree: ${(error as Error).message}`,
              }),
              isError: true,
            };
          }
        }

        // 删除分支
        try {
          execSync(`git branch -D "worktree/${worktreeName}"`, {
            cwd: this.repoRoot,
            stdio: 'pipe',
          });
        } catch {
          // 分支删除失败不是致命错误
        }
      }

      // 清除会话
      this.enterTool?.clearSession();

      const output: ExitWorktreeOutput = {
        success: true,
        message: action === 'keep'
          ? `Exited worktree. The worktree at ${worktreePath} has been kept.`
          : `Exited and removed worktree at ${worktreePath}.`,
        action,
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
}
