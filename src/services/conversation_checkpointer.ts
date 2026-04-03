/**
 * 第3层：业务逻辑层 - 对话检查点管理器
 *
 * 对应 Claude Code 的 conversation_checkpoint.ts（session 恢复支持）。
 * 功能：
 * 1. 保存对话历史快照（消息 + 元数据）
 * 2. 按 ID 加载检查点（用于会话恢复）
 * 3. 限制最大检查点数量（FIFO 淘汰）
 * 4. 提供最新检查点快捷访问
 */

interface Message {
  role: 'user' | 'assistant';
  content: string;
}

interface CheckpointMetadata {
  model: string;
  turnCount: number;
  [key: string]: unknown;
}

/** 保存检查点时传入的数据 */
export interface CheckpointInput {
  messages: Message[];
  metadata: CheckpointMetadata;
}

/** 加载检查点时返回的完整数据 */
export interface CheckpointData {
  id: string;
  savedAt: number;
  messages: Message[];
  metadata: CheckpointMetadata;
}

export interface CheckpointerOptions {
  /** 最多保留的检查点数量，默认 50 */
  maxCheckpoints?: number;
}

export class ConversationCheckpointer {
  private readonly maxCheckpoints: number;
  /** 有序 ID 列表（最旧在前） */
  private readonly order: string[] = [];
  private readonly store = new Map<string, CheckpointData>();

  constructor(opts: CheckpointerOptions = {}) {
    this.maxCheckpoints = opts.maxCheckpoints ?? 50;
  }

  /**
   * 保存一个对话检查点，返回新分配的 ID。
   * 超出 maxCheckpoints 时自动淘汰最旧的检查点。
   */
  save(input: CheckpointInput): string {
    const id = this._generateId();
    const data: CheckpointData = {
      id,
      savedAt: Date.now(),
      messages: [...input.messages],
      metadata: { ...input.metadata },
    };
    this.store.set(id, data);
    this.order.push(id);

    // 淘汰超出限制的旧检查点
    while (this.order.length > this.maxCheckpoints) {
      const oldestId = this.order.shift()!;
      this.store.delete(oldestId);
    }

    return id;
  }

  /** 按 ID 加载检查点，不存在时返回 null */
  load(id: string): CheckpointData | null {
    return this.store.get(id) ?? null;
  }

  /** 删除指定检查点（不存在时为 no-op） */
  delete(id: string): void {
    if (!this.store.has(id)) return;
    this.store.delete(id);
    const idx = this.order.indexOf(id);
    if (idx !== -1) this.order.splice(idx, 1);
  }

  /** 返回所有检查点 ID（按保存时间升序） */
  list(): string[] {
    return [...this.order];
  }

  /** 返回最新保存的检查点，无检查点时返回 null */
  latest(): CheckpointData | null {
    if (this.order.length === 0) return null;
    return this.store.get(this.order[this.order.length - 1]) ?? null;
  }

  private _generateId(): string {
    return `ckpt_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`;
  }
}
