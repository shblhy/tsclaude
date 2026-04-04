/**
 * SessionCheckpointManager - 会话检查点管理器
 *
 * 在会话中保存/恢复状态快照，支持：
 * - 创建带标签和时间戳的检查点
 * - 按ID恢复指定检查点
 * - 限制最大检查点数量（LRU淘汰）
 * - 删除和清除检查点
 */

export interface Checkpoint<T = unknown> {
  id: string;
  label: string;
  timestamp: number;
  state: T;
}

export interface CheckpointManagerOptions {
  maxCheckpoints?: number;
}

export class SessionCheckpointManager<T = unknown> {
  private checkpoints: Map<string, Checkpoint<T>> = new Map();
  private order: string[] = [];
  private readonly maxCheckpoints: number;
  private counter = 0;

  constructor(options: CheckpointManagerOptions = {}) {
    this.maxCheckpoints = options.maxCheckpoints ?? 100;
  }

  save(state: T, label: string): string {
    const id = `cp_${++this.counter}_${Date.now()}`;
    const checkpoint: Checkpoint<T> = {
      id,
      label,
      timestamp: Date.now(),
      state: JSON.parse(JSON.stringify(state)) as T,
    };
    this.checkpoints.set(id, checkpoint);
    this.order.push(id);

    // Evict oldest if over limit
    while (this.order.length > this.maxCheckpoints) {
      const oldest = this.order.shift()!;
      this.checkpoints.delete(oldest);
    }

    return id;
  }

  restore(id: string): T | null {
    const cp = this.checkpoints.get(id);
    if (!cp) return null;
    return JSON.parse(JSON.stringify(cp.state)) as T;
  }

  get(id: string): Checkpoint<T> | undefined {
    return this.checkpoints.get(id);
  }

  list(): Checkpoint<T>[] {
    return this.order.map(id => this.checkpoints.get(id)!).filter(Boolean);
  }

  latest(): Checkpoint<T> | null {
    if (this.order.length === 0) return null;
    const lastId = this.order[this.order.length - 1];
    return this.checkpoints.get(lastId) ?? null;
  }

  delete(id: string): boolean {
    const existed = this.checkpoints.delete(id);
    this.order = this.order.filter(i => i !== id);
    return existed;
  }

  clear(): void {
    this.checkpoints.clear();
    this.order = [];
  }
}
