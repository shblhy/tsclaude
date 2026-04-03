/**
 * ConversationExportFormatter - 对话历史导出格式化器
 *
 * 将对话消息列表格式化为不同导出格式（Markdown、纯文本、JSONL），
 * 对应 Claude Code conversation_exporter 的展示层格式化逻辑。
 */

export interface ConversationMessage {
  role: 'user' | 'assistant' | string;
  content: string;
  timestamp?: string;
}

export interface FormatOptions {
  includeTimestamps?: boolean;
}

export class ConversationExportFormatter {
  /** 格式化为 Markdown */
  toMarkdown(messages: ConversationMessage[], options: FormatOptions = {}): string {
    return messages.map(msg => {
      const roleName = msg.role.charAt(0).toUpperCase() + msg.role.slice(1);
      const header = options.includeTimestamps && msg.timestamp
        ? `**${roleName}** (${msg.timestamp})`
        : `**${roleName}**`;
      return `${header}\n\n${msg.content}`;
    }).join('\n\n---\n\n');
  }

  /** 格式化为纯文本 */
  toPlainText(messages: ConversationMessage[], options: FormatOptions = {}): string {
    return messages.map(msg => {
      const roleName = msg.role.charAt(0).toUpperCase() + msg.role.slice(1);
      const header = options.includeTimestamps && msg.timestamp
        ? `${roleName} (${msg.timestamp}):`
        : `${roleName}:`;
      return `${header}\n${msg.content}`;
    }).join('\n\n');
  }

  /** 格式化为 JSONL（每行一个 JSON 对象） */
  toJsonl(messages: ConversationMessage[]): string {
    return messages.map(msg => JSON.stringify(msg)).join('\n') + '\n';
  }

  /** 返回消息总数 */
  messageCount(messages: ConversationMessage[]): number {
    return messages.length;
  }

  /** 返回前 N 个单词组成的摘要预览 */
  summarize(messages: ConversationMessage[], wordLimit: number): string {
    if (messages.length === 0) return '';
    const firstContent = messages[0].content;
    const words = firstContent.split(/\s+/).slice(0, wordLimit);
    return words.join(' ');
  }
}
