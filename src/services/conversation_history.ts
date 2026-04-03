/**
 * ConversationHistory - 对话历史管理
 * 管理对话消息的添加、检索和截断
 */
export interface HistoryMessage {
  role: 'user' | 'assistant' | 'system';
  content: string;
  timestamp: number;
}

export interface ConversationHistoryOptions {
  maxSize?: number;
}

export class ConversationHistory {
  private messages: HistoryMessage[] = [];
  private maxSize: number;

  constructor(options: ConversationHistoryOptions = {}) {
    this.maxSize = options.maxSize ?? Infinity;
  }

  get length(): number {
    return this.messages.length;
  }

  addMessage(role: HistoryMessage['role'], content: string): void {
    this.messages.push({ role, content, timestamp: Date.now() });
    if (this.messages.length > this.maxSize) {
      this.messages = this.messages.slice(-this.maxSize);
    }
  }

  getMessages(): HistoryMessage[] {
    return [...this.messages];
  }

  getMessagesByRole(role: string): HistoryMessage[] {
    return this.messages.filter(m => m.role === role);
  }

  getLastN(n: number): HistoryMessage[] {
    return this.messages.slice(-n);
  }

  clear(): void {
    this.messages = [];
  }
}
