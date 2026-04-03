/**
 * 第3层：服务层 - Agent Worktree 隔离管理器
 *
 * 对应 Claude Code 中的 isolation: "worktree" 机制
 * 为每个 Agent 分配独立的 Git worktree 路径和 branch，避免主工作区污染
 *
 * 功能：
 * 1. 分配唯一 worktree 路径（baseDir/agent-{id}-{short-hash}）
 * 2. 生成唯一 branch 名（claude-agent/{agentId}/{short-hash}）
 * 3. 跟踪活跃 worktree 列表
 * 4. release / releaseAll 接口
 * 5. getOrCreate 幂等分配
 */
import * as path from 'node:path';
import * as crypto from 'node:crypto';

export interface WorktreeInfo {
  /** Agent ID */
  agentId: string;
  /** Git worktree 的文件系统路径 */
  worktreePath: string;
  /** 对应的 git branch 名 */
  branchName: string;
  /** 分配时间戳 */
  allocatedAt: number;
}

export interface WorktreeIsolationManagerOptions {
  /** worktree 根目录（通常是 .claude/worktrees） */
  baseDir: string;
  /** Git 仓库根目录 */
  repoRoot: string;
}

export class WorktreeIsolationManager {
  private readonly _baseDir: string;
  private readonly _repoRoot: string;
  private _active = new Map<string, WorktreeInfo>();

  constructor(opts: WorktreeIsolationManagerOptions) {
    this._baseDir = opts.baseDir;
    this._repoRoot = opts.repoRoot;
  }

  /**
   * 为 agent 分配新的 worktree（若已存在则抛出）
   */
  allocate(agentId: string): WorktreeInfo {
    if (this._active.has(agentId)) {
      throw new Error(`Worktree already allocated for agent "${agentId}"`);
    }

    const shortHash = crypto.randomBytes(4).toString('hex');
    const safeId = agentId.replace(/[^a-zA-Z0-9_-]/g, '-');
    const worktreePath = path.join(this._baseDir, `${safeId}-${shortHash}`);
    const branchName = `claude-agent/${safeId}/${shortHash}`;

    const info: WorktreeInfo = {
      agentId,
      worktreePath,
      branchName,
      allocatedAt: Date.now(),
    };

    this._active.set(agentId, info);
    return info;
  }

  /**
   * 幂等分配：已存在则返回现有，不存在则新建
   */
  getOrCreate(agentId: string): WorktreeInfo {
    return this._active.get(agentId) ?? this.allocate(agentId);
  }

  /**
   * 获取 agent 的 worktree 信息（不存在返回 null）
   */
  get(agentId: string): WorktreeInfo | null {
    return this._active.get(agentId) ?? null;
  }

  /**
   * 检测 agent 是否已有 worktree
   */
  hasWorktree(agentId: string): boolean {
    return this._active.has(agentId);
  }

  /**
   * 释放指定 agent 的 worktree（从活跃列表移除）
   * 注意：不执行 git worktree remove，由调用方负责实际清理
   */
  release(agentId: string): WorktreeInfo | null {
    const info = this._active.get(agentId) ?? null;
    this._active.delete(agentId);
    return info;
  }

  /**
   * 释放所有活跃 worktree
   */
  releaseAll(): WorktreeInfo[] {
    const all = [...this._active.values()];
    this._active.clear();
    return all;
  }

  /**
   * 列出所有活跃 worktree
   */
  listActive(): WorktreeInfo[] {
    return [...this._active.values()];
  }
}
