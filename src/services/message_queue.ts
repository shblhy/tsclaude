/**
 * MessageQueue - 消息队列
 *
 * 支持：
 * - 发布/订阅模式
 * - 多主题支持
 * - 同步消息消费
 * - 消息积压统计
 */

export type MessageHandler<T> = (message: T) => void;

export interface QueueStats {
  pending: number;
  processed: number;
}

export class MessageQueue<T = unknown> {
  private queues: Map<string, T[]> = new Map();
  private handlers: Map<string, MessageHandler<T>[]> = new Map();
  private stats: Map<string, QueueStats> = new Map();

  /** 向指定主题发布消息 */
  publish(topic: string, message: T): void {
    if (!this.queues.has(topic)) {
      this.queues.set(topic, []);
      this.stats.set(topic, { pending: 0, processed: 0 });
    }
    const stat = this.stats.get(topic)!;
    const handlers = this.handlers.get(topic) ?? [];
    if (handlers.length > 0) {
      // 直接投递给订阅者
      for (const h of handlers) h(message);
      stat.processed++;
    } else {
      // 积压在队列
      this.queues.get(topic)!.push(message);
      stat.pending++;
    }
  }

  /** 订阅指定主题，立即消费积压消息 */
  subscribe(topic: string, handler: MessageHandler<T>): void {
    if (!this.handlers.has(topic)) {
      this.handlers.set(topic, []);
    }
    this.handlers.get(topic)!.push(handler);

    // 消费积压
    const backlog = this.queues.get(topic) ?? [];
    const stat = this.stats.get(topic) ?? { pending: 0, processed: 0 };
    while (backlog.length > 0) {
      handler(backlog.shift()!);
      stat.pending--;
      stat.processed++;
    }
    this.stats.set(topic, stat);
  }

  /** 取消订阅 */
  unsubscribe(topic: string, handler: MessageHandler<T>): void {
    const handlers = this.handlers.get(topic);
    if (!handlers) return;
    const idx = handlers.indexOf(handler);
    if (idx !== -1) handlers.splice(idx, 1);
  }

  /** 手动拉取一条消息（不通过订阅） */
  poll(topic: string): T | undefined {
    const queue = this.queues.get(topic);
    if (!queue || queue.length === 0) return undefined;
    const msg = queue.shift()!;
    const stat = this.stats.get(topic)!;
    stat.pending--;
    stat.processed++;
    return msg;
  }

  /** 获取主题统计信息 */
  getStats(topic: string): QueueStats {
    return this.stats.get(topic) ?? { pending: 0, processed: 0 };
  }

  /** 清空指定主题 */
  clear(topic: string): void {
    this.queues.set(topic, []);
    const stat = this.stats.get(topic);
    if (stat) stat.pending = 0;
  }
}
