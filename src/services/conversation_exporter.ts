/**
 * 第3层：业务逻辑层 - 对话导出器
 *
 * 将对话历史导出为多种格式：
 * - Markdown（带角色标记、代码块）
 * - JSON（结构化、含元数据）
 * - 纯文本（简洁、无格式）
 * - 支持过滤（lastN）和元数据选项
 */

import type { MessageParam } from '@anthropic-ai/sdk/resources.js';

export type ExportFormat = 'markdown' | 'json' | 'text';

export interface ExportOptions {
  /** 自定义标题 */
  title?: string;
  /** 包含时间戳 */
  includeTimestamp?: boolean;
  /** 只导出最后 N 条 */
  lastN?: number;
}

export class ConversationExporter {
  /** 导出对话 */
  static export(messages: MessageParam[], format: ExportFormat, options: ExportOptions = {}): string {
    let msgs = messages;
    if (options.lastN && options.lastN > 0) {
      msgs = messages.slice(-options.lastN);
    }

    switch (format) {
      case 'markdown': return this.toMarkdown(msgs, options);
      case 'json':     return this.toJson(msgs, options);
      case 'text':     return this.toText(msgs);
    }
  }

  /** 估算导出大小（字节） */
  static estimateSize(messages: MessageParam[]): number {
    let size = 0;
    for (const msg of messages) {
      if (typeof msg.content === 'string') {
        size += msg.content.length;
      } else if (Array.isArray(msg.content)) {
        size += JSON.stringify(msg.content).length;
      }
    }
    return size;
  }

  private static toMarkdown(messages: MessageParam[], options: ExportOptions): string {
    const parts: string[] = [];

    // 标题
    const title = options.title ?? '对话记录';
    parts.push(`# ${title}`);
    parts.push('');

    if (options.includeTimestamp) {
      parts.push(`> 导出时间: ${new Date().toISOString()}`);
      parts.push('');
    }

    if (messages.length === 0) {
      parts.push('*对话为空*');
      return parts.join('\n');
    }

    for (const msg of messages) {
      const role = msg.role === 'user' ? '**用户**' : '**助手**';
      parts.push(`### ${role}`);
      parts.push('');
      parts.push(this.extractText(msg));
      parts.push('');
    }

    return parts.join('\n');
  }

  private static toJson(messages: MessageParam[], options: ExportOptions): string {
    const data = {
      metadata: {
        exportedAt: new Date().toISOString(),
        messageCount: messages.length,
        title: options.title,
      },
      messages: messages.map(msg => ({
        role: msg.role,
        content: typeof msg.content === 'string'
          ? msg.content
          : this.extractText(msg),
      })),
    };

    return JSON.stringify(data, null, 2);
  }

  private static toText(messages: MessageParam[]): string {
    if (messages.length === 0) return '(空对话)';

    const parts: string[] = [];

    for (const msg of messages) {
      const role = msg.role === 'user' ? '用户' : '助手';
      const text = this.extractText(msg);
      parts.push(`[${role}] ${text}`);
      parts.push('');
    }

    return parts.join('\n').trim();
  }

  private static extractText(msg: MessageParam): string {
    if (typeof msg.content === 'string') {
      return msg.content;
    }

    if (Array.isArray(msg.content)) {
      const parts: string[] = [];
      for (const block of msg.content) {
        if (typeof block === 'string') {
          parts.push(block);
        } else if ('text' in block && typeof block.text === 'string') {
          parts.push(block.text);
        } else if ('type' in block && block.type === 'tool_use') {
          parts.push(`[工具调用: ${(block as any).name}]`);
        }
      }
      return parts.join('\n');
    }

    return String(msg.content);
  }
}
