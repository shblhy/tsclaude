/**
 * 第3层：服务层 - Token 计数器
 *
 * 核心职责：
 * - 跟踪 token 使用量
 * - 管理预算限制
 * - 估算文本 token 数
 */

export interface TokenCounterOptions {
  maxTokens: number;
}

export class TokenCounter {
  private maxTokens: number;
  private inputTokens = 0;
  private outputTokens = 0;

  constructor(options: TokenCounterOptions) {
    this.maxTokens = options.maxTokens;
  }

  addInput(tokens: number): void {
    this.inputTokens += tokens;
  }

  addOutput(tokens: number): void {
    this.outputTokens += tokens;
  }

  getInputTokens(): number {
    return this.inputTokens;
  }

  getOutputTokens(): number {
    return this.outputTokens;
  }

  getTotal(): number {
    return this.inputTokens + this.outputTokens;
  }

  getRemaining(): number {
    return Math.max(0, this.maxTokens - this.getTotal());
  }

  isExceeded(): boolean {
    return this.getTotal() > this.maxTokens;
  }

  reset(): void {
    this.inputTokens = 0;
    this.outputTokens = 0;
  }

  estimate(text: string): number {
    return Math.ceil(text.length / 4);
  }
}
