/**
 * ConversationContextCompressor - 对话上下文压缩器
 *
 * 当消息列表超过 token 上限时，丢弃/摘要早期消息，
 * 始终保留最后 N 条完整消息，并插入一条 system 摘要消息。
 *
 * Token 估算：按字符数 / 4 近似（与 OpenAI tiktoken 常用估算一致）
 */

export interface Message {
  role: 'user' | 'assistant' | 'system';
  content: string;
}

export interface CompressOptions {
  /** 最大允许的 token 数 */
  maxTokens: number;
  /** 压缩时始终保留的最后 N 条消息（默认 6） */
  keepLastN?: number;
}

export interface CompressResult {
  messages: Message[];
  compressed: boolean;
}

export class ConversationContextCompressor {
  /**
   * 估算消息列表的 token 数（字符数 / 4）
   */
  estimateTokens(messages: Message[]): number {
    let total = 0;
    for (const msg of messages) {
      total += Math.ceil(msg.content.length / 4);
      total += 4; // role overhead
    }
    return total;
  }

  /**
   * 压缩消息列表以适应 maxTokens 限制
   */
  compress(messages: Message[], options: CompressOptions): CompressResult {
    if (messages.length === 0) {
      return { messages: [], compressed: false };
    }

    const { maxTokens, keepLastN = 6 } = options;
    const currentTokens = this.estimateTokens(messages);

    if (currentTokens <= maxTokens) {
      return { messages: [...messages], compressed: false };
    }

    // 保留最后 keepLastN 条
    const kept = Math.min(keepLastN, messages.length);
    const tailMessages = messages.slice(-kept);
    const headMessages = messages.slice(0, messages.length - kept);

    if (headMessages.length === 0) {
      // 即使只有 kept 条也超限，直接返回（最小情况）
      return { messages: tailMessages, compressed: false };
    }

    // 构建摘要消息
    const summaryContent = this.buildSummary(headMessages);
    const summaryMessage: Message = { role: 'system', content: summaryContent };

    // 逐步缩减 head，直到总 token 在限制内
    let result: Message[] = [summaryMessage, ...tailMessages];
    // 如果仍超限，缩减摘要内容
    while (this.estimateTokens(result) > maxTokens && summaryMessage.content.length > 20) {
      summaryMessage.content = summaryMessage.content.slice(
        0,
        Math.floor(summaryMessage.content.length * 0.7),
      );
    }

    return { messages: result, compressed: true };
  }

  /** 构建早期消息的摘要 */
  private buildSummary(messages: Message[]): string {
    const count = messages.length;
    const userCount = messages.filter((m) => m.role === 'user').length;
    const firstContent = messages[0]?.content.slice(0, 80) ?? '';
    return `[Context summary: ${count} earlier messages (${userCount} from user). First: "${firstContent}"]`;
  }
}
