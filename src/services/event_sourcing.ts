/**
 * EventSourcing
 *
 * 对应 Claude Code 操作历史追踪能力的事件溯源层。
 * 通过只追加的事件日志记录状态变更，支持事件重播和历史查询。
 */

export interface DomainEvent {
  type: string;
  payload: Record<string, unknown>;
  version?: number;
  timestamp?: number;
}

export interface StoredEvent extends DomainEvent {
  version: number;
  timestamp: number;
  aggregateId: string;
}

export class EventStore {
  private readonly streams = new Map<string, StoredEvent[]>();

  /** 向聚合的事件流追加新事件 */
  append(aggregateId: string, event: DomainEvent): void {
    if (!this.streams.has(aggregateId)) {
      this.streams.set(aggregateId, []);
    }
    const stream = this.streams.get(aggregateId)!;
    const version = stream.length + 1;
    stream.push({
      ...event,
      version,
      timestamp: Date.now(),
      aggregateId,
    });
  }

  /** 获取聚合的所有事件 */
  getEvents(aggregateId: string): StoredEvent[] {
    return this.streams.get(aggregateId) ?? [];
  }

  /** 获取指定版本（含）之后的事件 */
  getEventsFromVersion(aggregateId: string, fromVersion: number): StoredEvent[] {
    return this.getEvents(aggregateId).filter(e => e.version >= fromVersion);
  }

  /** 获取所有聚合 ID */
  getAllAggregateIds(): string[] {
    return Array.from(this.streams.keys());
  }
}

export type Reducer<S> = (state: S | null, event: StoredEvent) => S | null;

export class EventSourcingAggregate<S> {
  private state: S | null = null;

  constructor(
    private readonly aggregateId: string,
    private readonly store: EventStore,
    private readonly reducer: Reducer<S>,
  ) {
    this.replayEvents();
  }

  private replayEvents(): void {
    const events = this.store.getEvents(this.aggregateId);
    this.state = events.reduce(
      (s, e) => this.reducer(s, e),
      null as S | null,
    );
  }

  getState(): S | null {
    return this.state;
  }
}
