/**
 * AgentForkContextManager - Agent Fork 上下文管理器
 *
 * 对应 Claude Code 的 Agent fork 机制
 * 当父 Agent 启动子 Agent 时，需要：
 * 1. 注入 fork_directive 标记，防止子 Agent 递归创建子 Agent
 * 2. 从父 Agent 消息历史中提取最近 N 条消息作为上下文
 *
 * 设计原则：
 * - 克隆体（fork）不能再 fork：通过检测标记阻止递归
 * - 上下文窗口有限：只传递最近 N 条消息
 * - 不修改原始消息列表（不可变操作）
 */

/** Fork 指令标记 */
export const FORK_DIRECTIVE_MARKER = '<fork_directive>';

interface Message {
  role: 'user' | 'assistant';
  content: string;
}

export interface AgentForkContextOptions {
  /** 子 Agent 最多继承的消息数量，默认 20 */
  maxContextMessages?: number;
}

export class AgentForkContextManager {
  private readonly maxContextMessages: number;

  constructor(options: AgentForkContextOptions = {}) {
    this.maxContextMessages = options.maxContextMessages ?? 20;
  }

  /**
   * 生成 fork 指令文本
   * 注入到子 Agent 消息中，防止递归 fork
   */
  createForkDirective(): string {
    return `${FORK_DIRECTIVE_MARKER}You are a subagent. Do not spawn further subagents or fork the conversation. Complete the task directly.`;
  }

  /**
   * 检查消息列表中是否已有 fork 指令
   */
  hasForkDirective(messages: Message[]): boolean {
    return messages.some(m => m.content.includes(FORK_DIRECTIVE_MARKER));
  }

  /**
   * 将 fork 指令注入到消息列表
   * 若已有指令则不重复注入（返回原列表的浅拷贝）
   */
  injectForkDirective(messages: Message[]): Message[] {
    if (this.hasForkDirective(messages)) {
      return [...messages];
    }
    const directive: Message = {
      role: 'user',
      content: this.createForkDirective(),
    };
    return [...messages, directive];
  }

  /**
   * 从父 Agent 消息历史提取上下文
   * 返回最后 N 条消息
   */
  extractContextMessages(messages: Message[]): Message[] {
    if (messages.length <= this.maxContextMessages) {
      return [...messages];
    }
    return messages.slice(messages.length - this.maxContextMessages);
  }

  /**
   * 为子 Agent 准备完整消息列表
   * = extractContextMessages + injectForkDirective
   */
  prepareSubAgentMessages(parentMessages: Message[]): Message[] {
    const extracted = this.extractContextMessages(parentMessages);
    return this.injectForkDirective(extracted);
  }
}
