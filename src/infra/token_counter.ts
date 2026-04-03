/**
 * TokenCounter - Token 计数器（成本追踪）
 *
 * 对应 Claude Code 的 cost-tracker.ts
 * 用于估算和追踪 API token 使用量
 */

export interface TokenUsage {
  input: number;
  output: number;
  total?: number;
}

export interface Message {
  role: string;
  content: string | any[];
}

export class TokenCounter {
  private usage: TokenUsage = { input: 0, output: 0 };

  /**
   * 估算文本的 token 数量
   * 使用简单的字符数启发式：平均 4 字符 ≈ 1 token
   */
  count(text: string): number {
    return Math.ceil(text.length / 4);
  }

  /**
   * 估算消息数组的 token 数量
   */
  countMessages(messages: Message[]): number {
    let total = 0;
    for (const msg of messages) {
      const content = typeof msg.content === 'string'
        ? msg.content
        : JSON.stringify(msg.content);
      total += this.count(content);
      total += 4; // 消息结构开销
    }
    return total;
  }

  /**
   * 添加使用量
   */
  addUsage(usage: { input: number; output: number }): void {
    this.usage.input += usage.input;
    this.usage.output += usage.output;
  }

  /**
   * 获取总使用量
   */
  getTotalUsage(): TokenUsage {
    return {
      input: this.usage.input,
      output: this.usage.output,
      total: this.usage.input + this.usage.output
    };
  }

  /**
   * 重置计数器
   */
  reset(): void {
    this.usage = { input: 0, output: 0 };
  }
}
