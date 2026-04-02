/**
 * 第3层：服务层 - 上下文窗口管理器
 *
 * 管理对话的 token 预算和消息列表：
 * - Token 使用追踪
 * - 自动压缩触发阈值
 * - System prompt 预留空间
 * - 消息增删和查询
 * - 使用率统计
 */

export interface ContextMessage {
  role: string;
  content: string;
  tokens: number;
}

export interface ContextWindowOptions {
  /** 最大 token 数 */
  maxTokens: number;
  /** 压缩触发阈值（0-1），默认 0.9 */
  compactThreshold?: number;
  /** System prompt 预留 token 数 */
  systemPromptTokens?: number;
}

export interface UsageInfo {
  used: number;
  total: number;
  remaining: number;
  percentage: number;
}

export class ContextWindowManager {
  readonly maxTokens: number;
  private compactThreshold: number;
  private systemPromptTokens: number;
  private messages: ContextMessage[] = [];
  private _usedTokens = 0;

  constructor(options: ContextWindowOptions) {
    this.maxTokens = options.maxTokens;
    this.compactThreshold = options.compactThreshold ?? 0.9;
    this.systemPromptTokens = options.systemPromptTokens ?? 0;
  }

  get usedTokens(): number {
    return this._usedTokens;
  }

  get availableTokens(): number {
    return this.maxTokens - this.systemPromptTokens - this._usedTokens;
  }

  get messageCount(): number {
    return this.messages.length;
  }

  /** 添加消息 */
  addMessage(msg: ContextMessage): void {
    this.messages.push(msg);
    this._usedTokens += msg.tokens;
  }

  /** 获取所有消息 */
  getMessages(): ContextMessage[] {
    return [...this.messages];
  }

  /** 获取使用率 */
  getUsage(): UsageInfo {
    const effectiveMax = this.maxTokens - this.systemPromptTokens;
    return {
      used: this._usedTokens,
      total: effectiveMax,
      remaining: effectiveMax - this._usedTokens,
      percentage: Math.round((this._usedTokens / effectiveMax) * 100),
    };
  }

  /** 是否需要压缩 */
  needsCompaction(): boolean {
    const effectiveMax = this.maxTokens - this.systemPromptTokens;
    return this._usedTokens / effectiveMax >= this.compactThreshold;
  }

  /** 移除最旧的 N 条消息 */
  removeOldest(n: number): number {
    const toRemove = Math.min(n, this.messages.length);
    const removed = this.messages.splice(0, toRemove);
    for (const msg of removed) {
      this._usedTokens -= msg.tokens;
    }
    return toRemove;
  }

  /** 清空 */
  clear(): void {
    this.messages = [];
    this._usedTokens = 0;
  }
}
