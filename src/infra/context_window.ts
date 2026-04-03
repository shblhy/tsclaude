/**
 * ContextWindow - 上下文窗口管理
 *
 * 对应 Claude Code 的上下文管理机制
 * 用于管理对话历史，确保不超过模型的 token 限制
 */

import { TokenCounter } from './token_counter.js';

export interface Message {
  role: string;
  content: string | any[];
}

export class ContextWindow {
  private messages: Message[] = [];
  private tokenCounter = new TokenCounter();
  private currentTokens = 0;

  constructor(private maxTokens: number) {}

  /**
   * 添加消息到窗口
   */
  addMessage(message: Message): void {
    const tokens = this.tokenCounter.count(
      typeof message.content === 'string'
        ? message.content
        : JSON.stringify(message.content)
    );
    this.messages.push(message);
    this.currentTokens += tokens + 4; // 消息结构开销
  }

  /**
   * 检查消息是否能放入窗口
   */
  canFit(message: Message): boolean {
    const tokens = this.tokenCounter.count(
      typeof message.content === 'string'
        ? message.content
        : JSON.stringify(message.content)
    );
    return this.currentTokens + tokens + 4 <= this.maxTokens;
  }

  /**
   * 获取剩余 token 容量
   */
  getRemainingTokens(): number {
    return Math.max(0, this.maxTokens - this.currentTokens);
  }

  /**
   * 获取当前 token 使用量
   */
  getCurrentTokens(): number {
    return this.currentTokens;
  }

  /**
   * 获取最大 token 限制
   */
  getMaxTokens(): number {
    return this.maxTokens;
  }

  /**
   * 获取消息数量
   */
  getMessageCount(): number {
    return this.messages.length;
  }

  /**
   * 获取所有消息
   */
  getMessages(): Message[] {
    return [...this.messages];
  }

  /**
   * 移除最旧的 n 条消息
   */
  removeOldest(count: number): number {
    const removed = this.messages.splice(0, count);
    this.recalculateTokens();
    return removed.length;
  }

  /**
   * 清空所有消息
   */
  clear(): void {
    this.messages = [];
    this.currentTokens = 0;
  }

  /**
   * 重新计算 token 数量
   */
  private recalculateTokens(): void {
    this.currentTokens = this.tokenCounter.countMessages(this.messages);
  }
}
