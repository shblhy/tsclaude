import { join } from 'path';
import { Tool, ToolResult } from './base';

const VALID_WORKTREE_SLUG_SEGMENT = /^[a-zA-Z0-9._-]+$/;
const MAX_WORKTREE_SLUG_LENGTH = 64;

const ADJECTIVES = ['quick', 'lazy', 'happy', 'calm', 'brave', 'wise', 'kind', 'bold'];
const NOUNS = ['fox', 'dog', 'cat', 'bird', 'fish', 'bear', 'wolf', 'deer'];

export interface WorktreeSession {
  originalCwd: string;
  worktreePath: string;
  worktreeName: string;
  worktreeBranch?: string;
  originalBranch?: string;
  sessionId: string;
}

export class WorktreeTool implements Tool {
  readonly name = 'worktree';
  readonly description = 'Create isolated git worktree for parallel development';
  readonly inputSchema = {
    type: 'object',
    properties: {
      name: { type: 'string', description: 'Worktree name' },
      action: { type: 'string', enum: ['create', 'exit'], description: 'Action to perform' },
    },
  };

  private static currentSession: WorktreeSession | null = null;

  static validateWorktreeSlug(slug: string): void {
    if (slug.length > MAX_WORKTREE_SLUG_LENGTH) {
      throw new Error(`Invalid worktree name: must be ${MAX_WORKTREE_SLUG_LENGTH} characters or fewer`);
    }

    for (const segment of slug.split('/')) {
      if (segment === '.' || segment === '..') {
        throw new Error(`Invalid worktree name "${slug}": must not contain "." or ".." path segments`);
      }
      if (!VALID_WORKTREE_SLUG_SEGMENT.test(segment)) {
        throw new Error(`Invalid worktree name "${slug}": each segment must contain only letters, digits, dots, underscores, and dashes`);
      }
    }
  }

  static generateWorktreeName(): string {
    const adj1 = ADJECTIVES[Math.floor(Math.random() * ADJECTIVES.length)];
    const adj2 = ADJECTIVES[Math.floor(Math.random() * ADJECTIVES.length)];
    const noun = NOUNS[Math.floor(Math.random() * NOUNS.length)];
    return `${adj1}-${adj2}-${noun}`;
  }

  static getCurrentSession(): WorktreeSession | null {
    return this.currentSession;
  }

  isReadOnly(): boolean {
    return false;
  }

  isConcurrencySafe(): boolean {
    return false;
  }

  execute(input: Record<string, unknown>): ToolResult {
    const { name, action = 'create' } = input as { name?: string; action?: 'create' | 'exit' };

    try {
      if (action === 'create') {
        return this.createWorktree(name);
      } else if (action === 'exit') {
        return this.exitWorktree();
      }
      throw new Error(`Unknown action: ${action}`);
    } catch (error) {
      return {
        content: error instanceof Error ? error.message : String(error),
        isError: true,
      };
    }
  }

  private createWorktree(name?: string): ToolResult {
    const worktreeName = name || WorktreeTool.generateWorktreeName();
    WorktreeTool.validateWorktreeSlug(worktreeName);

    const cwd = process.cwd();
    const worktreePath = join(cwd, '.claude', 'worktrees', worktreeName);

    WorktreeTool.currentSession = {
      originalCwd: cwd,
      worktreePath,
      worktreeName,
      sessionId: Date.now().toString(),
    };

    return {
      content: `Worktree "${worktreeName}" created at ${worktreePath}`,
      isError: false,
    };
  }

  private exitWorktree(): ToolResult {
    const session = WorktreeTool.currentSession;
    if (!session) {
      return {
        content: 'No active worktree session',
        isError: true,
      };
    }

    WorktreeTool.currentSession = null;
    return {
      content: `Exited worktree "${session.worktreeName}"`,
      isError: false,
    };
  }
}
