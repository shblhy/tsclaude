/**
 * RemoteTaskMessageRelay - 远程任务消息中继
 *
 * 负责将远程任务产生的输出消息（文本、工具结果等）缓冲并按任务 id 分组，
 * 供调用方按需拉取（flush）。
 * 对应 Claude Code 中 Agent 子进程向主进程传递中间输出的消息总线。
 */

export interface RelayMessage {
  type: string;
  content: string;
  [key: string]: unknown;
}

export class RemoteTaskMessageRelay {
  private store: Map<string, RelayMessage[]> = new Map();

  /** 将消息投递到指定任务的队列 */
  relay(taskId: string, message: RelayMessage): void {
    if (!this.store.has(taskId)) {
      this.store.set(taskId, []);
    }
    this.store.get(taskId)!.push(message);
  }

  /** 获取任务所有消息（只读副本） */
  getMessages(taskId: string): RelayMessage[] {
    return this.store.get(taskId) ?? [];
  }

  /** 是否有待取消息 */
  hasMessages(taskId: string): boolean {
    const msgs = this.store.get(taskId);
    return msgs !== undefined && msgs.length > 0;
  }

  /** 取出并清空任务的所有消息 */
  flush(taskId: string): RelayMessage[] {
    const msgs = this.store.get(taskId) ?? [];
    this.store.delete(taskId);
    return msgs;
  }

  /** 当前有消息的任务数 */
  taskCount(): number {
    return this.store.size;
  }
}
