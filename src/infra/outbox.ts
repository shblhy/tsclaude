/**
 * 第1层：基础设施层 - Outbox
 *
 * 核心职责：
 * - Outbox 模式
 * - 可靠消息发送
 * - 事务性消息
 */

type Message = {
  id: string;
  eventType: string;
  payload: any;
  retries: number;
  status: 'pending' | 'sent' | 'failed';
  createdAt: number;
};

export class Outbox {
  private messages = new Map<string, Message>();

  constructor(private maxRetries: number = 3) {}

  add(eventType: string, payload: any): string {
    const id = this.generateId();
    this.messages.set(id, {
      id,
      eventType,
      payload,
      retries: 0,
      status: 'pending',
      createdAt: Date.now(),
    });
    return id;
  }

  getPending(): Message[] {
    return Array.from(this.messages.values())
      .filter(m => m.status === 'pending' && m.retries < this.maxRetries);
  }

  getByEvent(eventType: string): Message[] {
    return Array.from(this.messages.values())
      .filter(m => m.eventType === eventType);
  }

  markSent(id: string): void {
    const msg = this.messages.get(id);
    if (msg) {
      msg.status = 'sent';
    }
  }

  markFailed(id: string): void {
    const msg = this.messages.get(id);
    if (msg) {
      msg.retries++;
      if (msg.retries >= this.maxRetries) {
        msg.status = 'failed';
      }
    }
  }

  private generateId(): string {
    return `${Date.now()}-${Math.random().toString(36).slice(2)}`;
  }
}
