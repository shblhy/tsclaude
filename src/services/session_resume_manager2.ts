/**
 * SessionResumeManager2
 *
 * 对应 Claude Code 的 --resume / --continue 会话恢复功能。
 * 以内存 Map 管理会话快照，支持最新会话获取和容量上限驱逐。
 */

export interface SessionSnapshot {
  sessionId: string;
  messages: Array<{ role: string; content: string }>;
  model: string;
  savedAt: number;
}

export interface SessionResumeManagerOptions {
  maxSessions?: number;
}

export class SessionResumeManager {
  private readonly store = new Map<string, SessionSnapshot>();
  private readonly maxSessions: number;

  constructor(options: SessionResumeManagerOptions = {}) {
    this.maxSessions = options.maxSessions ?? Infinity;
  }

  /** 保存会话快照 */
  save(snapshot: SessionSnapshot): void {
    this.store.set(snapshot.sessionId, { ...snapshot });
    this.evictIfNeeded();
  }

  /** 加载会话快照 */
  load(sessionId: string): SessionSnapshot | undefined {
    return this.store.get(sessionId);
  }

  /** 是否存在会话 */
  has(sessionId: string): boolean {
    return this.store.has(sessionId);
  }

  /** 删除会话 */
  delete(sessionId: string): void {
    this.store.delete(sessionId);
  }

  /** 返回最近保存的会话（savedAt 最大） */
  latest(): SessionSnapshot | undefined {
    if (this.store.size === 0) return undefined;
    let latest: SessionSnapshot | undefined;
    for (const s of this.store.values()) {
      if (!latest || s.savedAt > latest.savedAt) {
        latest = s;
      }
    }
    return latest;
  }

  /** 返回所有会话，按 savedAt 降序排列 */
  list(): SessionSnapshot[] {
    return [...this.store.values()].sort((a, b) => b.savedAt - a.savedAt);
  }

  private evictIfNeeded(): void {
    if (this.store.size <= this.maxSessions) return;
    // 驱逐最旧的
    let oldest: SessionSnapshot | undefined;
    for (const s of this.store.values()) {
      if (!oldest || s.savedAt < oldest.savedAt) {
        oldest = s;
      }
    }
    if (oldest) this.store.delete(oldest.sessionId);
  }
}
