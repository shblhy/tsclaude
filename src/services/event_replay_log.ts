/**
 * EventReplayLog - 事件回放日志
 *
 * 记录任意事件序列，赋予自增序列号，支持：
 * - append：追加事件
 * - getAll / getSince：查询事件
 * - filter：条件过滤
 * - replay：按顺序回放（可指定起始序列号）
 * - clear：清空日志
 */

/** 事件的原始数据 */
export interface EventData {
  type: string;
  payload: unknown;
}

/** 日志条目（附加元信息） */
export interface LogEntry {
  /** 自增序列号（从 0 开始） */
  seq: number;
  /** 记录时的时间戳（ms） */
  timestamp: number;
  /** 原始事件 */
  event: EventData;
}

export class EventReplayLog {
  private entries: LogEntry[] = [];
  private nextSeq: number = 0;

  /** 追加一个事件到日志末尾 */
  append(event: EventData): LogEntry {
    const entry: LogEntry = {
      seq: this.nextSeq++,
      timestamp: Date.now(),
      event,
    };
    this.entries.push(entry);
    return entry;
  }

  /** 返回日志中的事件总数 */
  size(): number {
    return this.entries.length;
  }

  /** 返回全部日志条目（有序） */
  getAll(): LogEntry[] {
    return [...this.entries];
  }

  /**
   * 返回序列号 >= fromSeq 的所有条目
   * @param fromSeq 起始序列号（含）
   */
  getSince(fromSeq: number): LogEntry[] {
    return this.entries.filter((e) => e.seq >= fromSeq);
  }

  /**
   * 按条件过滤日志条目
   * @param predicate 接受 EventData，返回 true 则保留
   */
  filter(predicate: (event: EventData) => boolean): LogEntry[] {
    return this.entries.filter((e) => predicate(e.event));
  }

  /**
   * 按顺序回放日志，对每条条目调用 handler
   * @param handler 事件处理函数
   * @param fromSeq 起始序列号（含），默认 0
   */
  replay(handler: (entry: LogEntry) => void, fromSeq: number = 0): void {
    for (const entry of this.entries) {
      if (entry.seq >= fromSeq) {
        handler(entry);
      }
    }
  }

  /** 清空所有日志并重置序列号 */
  clear(): void {
    this.entries = [];
    this.nextSeq = 0;
  }
}
