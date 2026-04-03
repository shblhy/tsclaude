/**
 * ForkContextInheritor
 *
 * 对应 Claude Code 的 forkContextMessages 机制：
 * 子 Agent 继承父进程完整对话上下文，
 * 并注入 fork_directive 防止递归 fork。
 *
 * 核心行为：
 * 1. 将父进程消息列表传递给子 Agent
 * 2. 注入 <fork_directive> 标记，防止子 Agent 再次 fork
 * 3. 支持深度限制（maxDepth）防止无限递归
 * 4. 支持消息数量裁剪（maxInheritedMessages）控制上下文大小
 */

export interface ConversationMessage {
  role: 'user' | 'assistant';
  content: string;
}

export interface ForkOptions {
  /** 最大 fork 深度，超过后 canFork() 返回 false */
  maxDepth: number;
  /** 最多从父进程继承的消息数（保留最新），undefined = 不限制 */
  maxInheritedMessages?: number;
}

const FORK_DIRECTIVE_CONTENT =
  '[fork_directive] You are a subagent. Do not recursively spawn additional agents.';

export class ForkContextInheritor {
  private readonly maxDepth: number;
  private readonly maxInheritedMessages: number | undefined;
  private _depth = 0;

  constructor(options: ForkOptions) {
    this.maxDepth = options.maxDepth;
    this.maxInheritedMessages = options.maxInheritedMessages;
  }

  /**
   * 为子 Agent 生成继承的上下文消息列表。
   * 1. 从父消息列表中截取（保留最新 maxInheritedMessages 条）
   * 2. 追加 fork_directive 系统提示消息
   */
  inherit(parentMessages: ConversationMessage[], _childAgentId: string): ConversationMessage[] {
    if (parentMessages.length === 0) return [];

    // 裁剪父消息（保留最新 N 条）
    let messages = [...parentMessages];
    if (this.maxInheritedMessages !== undefined && messages.length > this.maxInheritedMessages) {
      messages = messages.slice(messages.length - this.maxInheritedMessages);
    }

    // 追加 fork_directive 防止递归 fork
    messages.push({
      role: 'user',
      content: FORK_DIRECTIVE_CONTENT,
    });

    return messages;
  }

  /** 当前 fork 深度 */
  currentDepth(): number {
    return this._depth;
  }

  /** 增加 fork 深度计数 */
  incrementDepth(): void {
    this._depth++;
  }

  /** 检查是否可以继续 fork（未达到 maxDepth） */
  canFork(): boolean {
    return this._depth < this.maxDepth;
  }

  /** 重置深度计数器 */
  reset(): void {
    this._depth = 0;
  }
}
