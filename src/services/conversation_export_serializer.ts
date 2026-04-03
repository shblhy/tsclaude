/**
 * ConversationExportSerializer
 *
 * 对应 Claude Code 的 conversation_exporter.ts
 * 将对话历史导出为 JSON / Markdown 格式
 */

export enum ExportFormat {
  JSON = 'json',
  MARKDOWN = 'markdown',
}

export interface ExportOptions {
  format: ExportFormat;
  title?: string;
  filterRoles?: string[];
}

interface Message {
  role: string;
  content: string;
}

export class ConversationExportSerializer {
  serialize(messages: Message[], options: ExportOptions): string {
    let filtered = messages;
    if (options.filterRoles && options.filterRoles.length > 0) {
      const roles = new Set(options.filterRoles);
      filtered = messages.filter((m) => roles.has(m.role));
    }

    if (options.format === ExportFormat.JSON) {
      return this.toJSON(filtered, options.title);
    }
    return this.toMarkdown(filtered, options.title);
  }

  private toJSON(messages: Message[], title?: string): string {
    if (title) {
      return JSON.stringify({ title, messages }, null, 2);
    }
    return JSON.stringify(messages, null, 2);
  }

  private toMarkdown(messages: Message[], title?: string): string {
    if (messages.length === 0) return '';
    const lines: string[] = [];
    if (title) {
      lines.push(`# ${title}`, '');
    }
    for (const msg of messages) {
      const heading = msg.role.charAt(0).toUpperCase() + msg.role.slice(1);
      lines.push(`## ${heading}`, '', msg.content, '');
    }
    return lines.join('\n');
  }

  /** 估计序列化后的字节大小（仅统计字符数） */
  estimateSize(messages: Message[], format: ExportFormat): number {
    if (messages.length === 0) return 0;
    const serialized = this.serialize(messages, { format });
    return serialized.length;
  }
}
