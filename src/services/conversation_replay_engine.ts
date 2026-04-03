/**
 * ConversationReplayEngine - 会话重放引擎
 * 对已保存的 JSONL 会话消息进行有序重放，支持起始 ID、截止 ID 和角色过滤，
 * 对应 Claude Code 会话历史查看和重放功能
 */

export type MessageRole = 'user' | 'assistant' | 'system';

export interface ReplayMessage {
  id: string;
  role: MessageRole;
  content: string;
  timestamp: number;
  [key: string]: unknown;
}

export interface ReplayOptions {
  role?: MessageRole;
}

export class ConversationReplayEngine {
  private readonly messages: ReplayMessage[];

  constructor(messages: ReplayMessage[]) {
    this.messages = [...messages];
  }

  /**
   * 重放所有消息，按时间顺序调用 callback
   */
  replay(callback: (msg: ReplayMessage) => void, options: ReplayOptions = {}): void {
    for (const msg of this.messages) {
      if (options.role && msg.role !== options.role) continue;
      callback(msg);
    }
  }

  /**
   * 从指定 ID 的消息开始重放（含该消息）
   */
  replayFrom(fromId: string, callback: (msg: ReplayMessage) => void, options: ReplayOptions = {}): void {
    let started = false;
    for (const msg of this.messages) {
      if (msg.id === fromId) started = true;
      if (!started) continue;
      if (options.role && msg.role !== options.role) continue;
      callback(msg);
    }
  }

  /**
   * 重放直到指定 ID 的消息（含该消息）
   */
  replayUpTo(toId: string, callback: (msg: ReplayMessage) => void, options: ReplayOptions = {}): void {
    for (const msg of this.messages) {
      if (options.role && msg.role !== options.role) {
        if (msg.id === toId) break;
        continue;
      }
      callback(msg);
      if (msg.id === toId) break;
    }
  }

  /**
   * 返回两个 ID 之间（含两端）的消息切片
   */
  slice(fromId: string, toId: string): ReplayMessage[] {
    const start = this.messages.findIndex(m => m.id === fromId);
    const end = this.messages.findIndex(m => m.id === toId);
    if (start === -1 || end === -1 || start > end) return [];
    return this.messages.slice(start, end + 1);
  }

  /**
   * 通过 ID 查找消息
   */
  findById(id: string): ReplayMessage | undefined {
    return this.messages.find(m => m.id === id);
  }

  /**
   * 消息总数
   */
  get messageCount(): number {
    return this.messages.length;
  }
}
