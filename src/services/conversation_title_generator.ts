/**
 * 第3层：业务逻辑层 - ConversationTitleGenerator
 *
 * 核心职责：
 * - 从对话消息自动生成简短可读标题
 * - 截断过长内容，附加省略号
 * - 去除 Markdown 标记和多余空白
 */

export interface ConversationMessage {
  role: 'user' | 'assistant' | 'system';
  content: string;
}

export interface ConversationTitleGeneratorOptions {
  maxLength?: number;
}

export class ConversationTitleGenerator {
  private readonly maxLength: number;
  private static readonly DEFAULT_TITLE = 'New Conversation';

  constructor(options: ConversationTitleGeneratorOptions = {}) {
    this.maxLength = options.maxLength ?? 60;
  }

  generate(messages: ConversationMessage[]): string {
    const source = this.findSourceMessage(messages);
    if (!source) return ConversationTitleGenerator.DEFAULT_TITLE;

    const cleaned = this.stripMarkdown(source.content);
    const normalized = this.normalizeWhitespace(cleaned);
    return this.truncate(normalized);
  }

  private findSourceMessage(messages: ConversationMessage[]): ConversationMessage | undefined {
    // Prefer first user message
    const userMsg = messages.find(m => m.role === 'user');
    if (userMsg) return userMsg;
    // Fall back to first non-system message
    return messages.find(m => m.role !== 'system');
  }

  private stripMarkdown(text: string): string {
    return text
      .replace(/\*\*([^*]+)\*\*/g, '$1')  // bold
      .replace(/_([^_]+)_/g, '$1')         // italic
      .replace(/`([^`]+)`/g, '$1')         // inline code
      .replace(/#{1,6}\s+/g, '')            // headings
      .replace(/\[([^\]]+)\]\([^)]+\)/g, '$1'); // links
  }

  private normalizeWhitespace(text: string): string {
    return text.trim().replace(/\s+/g, ' ');
  }

  private truncate(text: string): string {
    if (text.length <= this.maxLength) return text;
    const ellipsis = '...';
    return text.slice(0, this.maxLength - ellipsis.length) + ellipsis;
  }
}
