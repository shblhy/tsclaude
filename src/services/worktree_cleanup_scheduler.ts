/**
 * 第3层：业务逻辑层 - Worktree 清理调度器
 *
 * 跟踪 Agent 子进程创建的 Git worktree，在 Agent 完成后或超时后
 * 调用底层删除函数进行清理，避免残留 worktree 占用磁盘空间。
 *
 * 对应 Claude Code 中 agentWorktreeProvisioner.ts 的清理逻辑。
 */

export interface WorktreeRecord {
  id: string;
  path: string;
  agentId: string;
  createdAt: number;
  done?: boolean;
}

interface WorktreeCleanupSchedulerOptions {
  /** 底层删除 worktree 的函数（接受路径） */
  removeWorktree: (path: string) => Promise<void>;
  /** 超过此秒数视为超时需清理，默认 3600（1小时） */
  maxAgeSec?: number;
}

export class WorktreeCleanupScheduler {
  private readonly removeWorktree: (path: string) => Promise<void>;
  private readonly maxAgeSec: number;
  private readonly records = new Map<string, WorktreeRecord>();
  private _cleanupCount: number = 0;
  private _errorCount: number = 0;

  constructor(options: WorktreeCleanupSchedulerOptions) {
    this.removeWorktree = options.removeWorktree;
    this.maxAgeSec = options.maxAgeSec ?? 3600;
  }

  /** 注册新 worktree */
  register(record: WorktreeRecord): void {
    this.records.set(record.id, { ...record, done: false });
  }

  /** 标记 worktree 为完成（待清理），返回是否找到 */
  markDone(id: string): boolean {
    const record = this.records.get(id);
    if (!record) return false;
    record.done = true;
    return true;
  }

  /** 获取 worktree 记录 */
  get(id: string): WorktreeRecord | undefined {
    return this.records.get(id);
  }

  /** 列出所有 worktree 记录 */
  list(): WorktreeRecord[] {
    return Array.from(this.records.values());
  }

  /** 执行清理：删除所有 done 或超时的 worktree */
  async cleanup(): Promise<void> {
    const now = Date.now();
    const toRemove: WorktreeRecord[] = [];

    for (const record of this.records.values()) {
      const ageMs = now - record.createdAt;
      if (record.done || ageMs > this.maxAgeSec * 1000) {
        toRemove.push(record);
      }
    }

    for (const record of toRemove) {
      this.records.delete(record.id);
      try {
        await this.removeWorktree(record.path);
        this._cleanupCount++;
      } catch {
        this._errorCount++;
        this._cleanupCount++;
      }
    }
  }

  /** 累计成功/失败清理的 worktree 总数 */
  get cleanupCount(): number {
    return this._cleanupCount;
  }

  /** 累计清理时遇到的错误数 */
  get errorCount(): number {
    return this._errorCount;
  }
}
