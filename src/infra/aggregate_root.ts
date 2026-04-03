/**
 * 第1层：基础设施层 - Aggregate Root
 *
 * 核心职责：
 * - 聚合根管理
 * - 领域事件发布
 * - 一致性边界
 */

export interface DomainEvent {
  occurredAt: Date;
  eventType: string;
}

export abstract class AggregateRoot<T> {
  private domainEvents: DomainEvent[] = [];

  protected addDomainEvent(event: DomainEvent): void {
    this.domainEvents.push(event);
  }

  getDomainEvents(): DomainEvent[] {
    return [...this.domainEvents];
  }

  clearDomainEvents(): void {
    this.domainEvents = [];
  }

  abstract getId(): T;
}
