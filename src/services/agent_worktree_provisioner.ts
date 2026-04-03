/**
 * AgentWorktreeProvisioner
 *
 * 对应 Claude Code 的 isolation: "worktree" 机制：
 * 为每个 Agent 子进程分配独立的 Git worktree 路径记录，
 * 实现文件系统级别的隔离，防止多 Agent 并发写入冲突。
 *
 * 注意：本类只负责路径规划和记录管理，
 * 实际的 git worktree add/remove 命令由调用方执行。
 */

export interface WorktreeRecord {
  /** Worktree 的绝对路径 */
  path: string;
  /** 对应的 Git 分支名 */
  branchName: string;
  /** 所属的 Agent ID */
  agentId: string;
  /** 创建时间戳 */
  createdAt: number;
}

export interface ProvisionerOptions {
  /** Worktree 的基础目录 */
  basePath: string;
}

export class AgentWorktreeProvisioner {
  private readonly basePath: string;
  private readonly records = new Map<string, WorktreeRecord>();

  constructor(options: ProvisionerOptions) {
    this.basePath = options.basePath;
  }

  /**
   * 为指定 agentId 分配一个新的 worktree 路径记录。
   * 路径格式：{basePath}/{agentId}-{timestamp}
   * 分支格式：claude/agent/{agentId}/{timestamp}
   */
  provision(agentId: string): WorktreeRecord {
    const timestamp = Date.now();
    // 使用随机后缀避免同一毫秒内的碰撞
    const suffix = Math.random().toString(36).slice(2, 7);
    const dirName = `${agentId}-${timestamp}-${suffix}`;
    const path = `${this.basePath}/${dirName}`;
    const branchName = `claude/agent/${agentId}/${timestamp}-${suffix}`;

    const record: WorktreeRecord = {
      path,
      branchName,
      agentId,
      createdAt: timestamp,
    };

    this.records.set(path, record);
    return record;
  }

  /** 返回所有已分配的 worktree 记录 */
  list(): WorktreeRecord[] {
    return Array.from(this.records.values());
  }

  /**
   * 释放（移除）指定路径的 worktree 记录。
   * 路径不存在时静默忽略。
   */
  release(path: string): void {
    this.records.delete(path);
  }

  /** 返回指定 agentId 的所有 worktree 记录 */
  getByAgentId(agentId: string): WorktreeRecord[] {
    return Array.from(this.records.values()).filter(r => r.agentId === agentId);
  }
}
