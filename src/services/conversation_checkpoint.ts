/**
 * ConversationCheckpoint - 对话检查点管理器
 *
 * 对应 Claude Code /rewind 命令的快照存储与恢复
 */

type Message = { role: string; content: string };

export type CheckpointMeta = {
  id: number;
  name: string;
  messageCount: number;
  createdAt: number;
};

type CheckpointEntry = CheckpointMeta & {
  messages: Message[];
};

export class ConversationCheckpoint {
  private readonly _entries: CheckpointEntry[] = [];
  private _counter = 0;
  private readonly _maxCheckpoints: number;

  constructor(opts: { maxCheckpoints?: number } = {}) {
    this._maxCheckpoints = opts.maxCheckpoints ?? Infinity;
  }

  save(name: string, messages: Message[]): CheckpointMeta {
    const entry: CheckpointEntry = {
      id: ++this._counter,
      name,
      messageCount: messages.length,
      createdAt: Date.now(),
      messages: [...messages],
    };
    this._entries.push(entry);

    // Trim oldest if over limit
    while (
      this._maxCheckpoints !== Infinity &&
      this._entries.length > this._maxCheckpoints
    ) {
      this._entries.shift();
    }

    return this._meta(entry);
  }

  restore(id: number): Message[] | null {
    const entry = this._entries.find(e => e.id === id);
    if (!entry) return null;
    return [...entry.messages];
  }

  list(): CheckpointMeta[] {
    return this._entries.map(e => this._meta(e));
  }

  delete(id: number): void {
    const idx = this._entries.findIndex(e => e.id === id);
    if (idx !== -1) this._entries.splice(idx, 1);
  }

  latest(): CheckpointMeta | null {
    if (this._entries.length === 0) return null;
    return this._meta(this._entries[this._entries.length - 1]!);
  }

  private _meta(e: CheckpointEntry): CheckpointMeta {
    return {
      id: e.id,
      name: e.name,
      messageCount: e.messageCount,
      createdAt: e.createdAt,
    };
  }
}
