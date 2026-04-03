/**
 * 第2层：工具层 - 工具执行队列
 *
 * 核心职责：
 * - 管理工具调用队列
 * - FIFO 执行顺序
 * - 队列状态查询
 */

export interface ToolCall {
  id: string;
  name: string;
  input: any;
}

export class ToolExecutionQueue {
  private queue: ToolCall[] = [];

  enqueue(call: ToolCall): void {
    this.queue.push(call);
  }

  dequeue(): ToolCall | null {
    return this.queue.shift() ?? null;
  }

  peek(): ToolCall | null {
    return this.queue[0] ?? null;
  }

  size(): number {
    return this.queue.length;
  }

  isEmpty(): boolean {
    return this.queue.length === 0;
  }

  clear(): void {
    this.queue = [];
  }
}
