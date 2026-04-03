/**
 * 第3层：业务逻辑层 - 会话导出格式化器
 *
 * 对应 Claude Code 的 ExportDialog.tsx 功能。
 * 将 Anthropic API 消息历史导出为多种格式：
 * - Markdown：带 ## User / ## Assistant 标题
 * - JSON：原始数据数组
 * - PlainText：纯文本，无 Markdown 语法
 * - HTML：简单 HTML 页面
 */
import type { MessageParam } from '@anthropic-ai/sdk/resources.js';

export const enum ExportFormat {
  Markdown = 'markdown',
  JSON = 'json',
  PlainText = 'plaintext',
  HTML = 'html',
}

export interface ExportStats {
  totalMessages: number;
  userMessages: number;
  assistantMessages: number;
  toolCallCount: number;
  totalCharacters: number;
}

export class SessionExportFormatter {
  /** 将消息历史格式化为指定格式 */
  format(messages: MessageParam[], fmt: ExportFormat): string {
    switch (fmt) {
      case ExportFormat.Markdown: return this._toMarkdown(messages);
      case ExportFormat.JSON: return JSON.stringify(messages, null, 2);
      case ExportFormat.PlainText: return this._toPlainText(messages);
      case ExportFormat.HTML: return this._toHTML(messages);
    }
  }

  /** 计算导出统计信息 */
  stats(messages: MessageParam[]): ExportStats {
    let userMessages = 0;
    let assistantMessages = 0;
    let toolCallCount = 0;
    let totalCharacters = 0;

    for (const msg of messages) {
      if (msg.role === 'user') {
        userMessages++;
        totalCharacters += this._textLength(msg.content);
      } else {
        assistantMessages++;
        totalCharacters += this._textLength(msg.content);
        if (Array.isArray(msg.content)) {
          for (const block of msg.content as any[]) {
            if (block.type === 'tool_use') toolCallCount++;
          }
        }
      }
    }

    return {
      totalMessages: messages.length,
      userMessages,
      assistantMessages,
      toolCallCount,
      totalCharacters,
    };
  }

  private _toMarkdown(messages: MessageParam[]): string {
    const lines: string[] = [];
    for (const msg of messages) {
      const heading = msg.role === 'user' ? '## User' : '## Assistant';
      lines.push(heading);
      lines.push('');
      lines.push(this._renderContent(msg.content, 'md'));
      lines.push('');
    }
    return lines.join('\n');
  }

  private _toPlainText(messages: MessageParam[]): string {
    const lines: string[] = [];
    for (const msg of messages) {
      const prefix = msg.role === 'user' ? 'User: ' : 'Assistant: ';
      lines.push(prefix + this._renderContent(msg.content, 'text'));
      lines.push('');
    }
    return lines.join('\n');
  }

  private _toHTML(messages: MessageParam[]): string {
    const inner = messages.map(msg => {
      const cls = msg.role === 'user' ? 'user' : 'assistant';
      const text = this._escape(this._renderContent(msg.content, 'text'));
      return `<div class="${cls}"><strong>${msg.role}:</strong> <p>${text}</p></div>`;
    }).join('\n');

    return `<html><body>${inner}</body></html>`;
  }

  private _renderContent(content: MessageParam['content'], mode: 'md' | 'text'): string {
    if (typeof content === 'string') return content;
    if (!Array.isArray(content)) return '';

    const parts: string[] = [];
    for (const block of content as any[]) {
      if (block.type === 'text') {
        parts.push(block.text);
      } else if (block.type === 'tool_use') {
        if (mode === 'md') {
          parts.push(`\n**Tool: ${block.name}**\n\`\`\`json\n${JSON.stringify(block.input, null, 2)}\n\`\`\``);
        } else {
          parts.push(`[Tool: ${block.name}] ${JSON.stringify(block.input)}`);
        }
      } else if (block.type === 'tool_result') {
        const text = typeof block.content === 'string' ? block.content : JSON.stringify(block.content);
        parts.push(mode === 'md' ? `\n**Tool Result:**\n\`\`\`\n${text}\n\`\`\`` : `[Result: ${text}]`);
      }
    }
    return parts.join('\n');
  }

  private _textLength(content: MessageParam['content']): number {
    return this._renderContent(content, 'text').length;
  }

  private _escape(str: string): string {
    return str
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;');
  }
}
