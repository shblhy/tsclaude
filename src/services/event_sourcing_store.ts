/**
 * EventSourcingStore - 事件溯源存储
 *
 * 实现事件溯源（Event Sourcing）模式。
 * 所有状态变更以不可变事件形式追加存储，支持版本化和状态重放。
 */

export interface DomainEvent<T = Record<string, unknown>> {
  type: string;
  payload: T;
}

export interface StoredEvent<T = Record<string, unknown>> extends DomainEvent<T> {
  version: number;
  timestamp: number;
}

export class EventSourcingStore<T = Record<string, unknown>> {
  private events: StoredEvent<T>[] = [];
  private version = 0;

  /** 追加新事件 */
  append(event: DomainEvent<T>): StoredEvent<T> {
    this.version++;
    const stored: StoredEvent<T> = {
      type: event.type,
      payload: JSON.parse(JSON.stringify(event.payload)),
      version: this.version,
      timestamp: Date.now(),
    };
    this.events.push(stored);
    return stored;
  }

  /** 获取所有事件 */
  getEvents(): readonly StoredEvent<T>[] {
    return [...this.events];
  }

  /** 获取从指定版本开始的事件（含该版本） */
  getEventsFrom(fromVersion: number): StoredEvent<T>[] {
    return this.events.filter(e => e.version >= fromVersion);
  }

  /** 重放事件，从初始状态聚合出当前状态 */
  replay<S>(initialState: S, reducer: (state: S, event: StoredEvent<T>) => S): S {
    return this.events.reduce(reducer, initialState);
  }

  /** 获取当前最新版本号 */
  getLatestVersion(): number {
    return this.version;
  }

  /** 获取事件总数 */
  count(): number {
    return this.events.length;
  }
}
