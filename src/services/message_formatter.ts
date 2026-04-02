/**
 * 第3层：业务逻辑层 - 消息格式化器
 *
 * 将 Anthropic API 格式的消息列表转为人类可读的文本。
 * 支持三种格式：
 * - format: 带标签的详细文本
 * - formatCompact: 紧凑模式（截断长内容）
 * - formatMarkdown: Markdown 格式
 */
import type { MessageParam } from '@anthropic-ai/sdk/resources.js';

interface FormatOptions {
  /** 只格式化最后 N 条消息 */
  lastN?: number;
}

export class MessageFormatter {
  /** 详细文本格式 */
  static format(messages: MessageParam[], options?: FormatOptions): string {
    const msgs = applyOptions(messages, options);
    if (msgs.length === 0) return '';

    const parts: string[] = [];
    for (const msg of msgs) {
      parts.push(formatMessage(msg));
    }
    return parts.join('\n\n');
  }

  /** 紧凑格式（截断长内容） */
  static formatCompact(messages: MessageParam[], maxCharsPerMsg: number = 200): string {
    if (messages.length === 0) return '';

    const parts: string[] = [];
    for (const msg of messages) {
      const role = msg.role === 'user' ? '用户' : '助手';
      const text = extractText(msg.content);
      const truncated = text.length > maxCharsPerMsg
        ? text.slice(0, maxCharsPerMsg) + '...'
        : text;
      if (truncated) {
        parts.push(`[${role}] ${truncated}`);
      }
    }
    return parts.join('\n');
  }

  /** Markdown 格式 */
  static formatMarkdown(messages: MessageParam[]): string {
    if (messages.length === 0) return '';

    const parts: string[] = [];
    for (const msg of messages) {
      const role = msg.role === 'user' ? '用户' : '助手';
      parts.push(`## ${role}`);
      parts.push('');

      if (typeof msg.content === 'string') {
        parts.push(msg.content);
      } else if (Array.isArray(msg.content)) {
        for (const block of msg.content as any[]) {
          if (block.type === 'text' && block.text) {
            parts.push(block.text);
          } else if (block.type === 'tool_use') {
            parts.push(`**工具调用**: \`${block.name}\``);
            parts.push('```json');
            parts.push(JSON.stringify(block.input ?? {}, null, 2));
            parts.push('```');
          } else if (block.type === 'tool_result') {
            const isError = (block as any).is_error;
            const prefix = isError ? '**工具结果 (错误)**:' : '**工具结果**:';
            parts.push(prefix);
            parts.push('```');
            parts.push(typeof block.content === 'string' ? block.content : JSON.stringify(block.content));
            parts.push('```');
          }
        }
      }
      parts.push('');
    }
    return parts.join('\n');
  }
}

function applyOptions(messages: MessageParam[], options?: FormatOptions): MessageParam[] {
  if (!options?.lastN) return messages;
  return messages.slice(-options.lastN);
}

function formatMessage(msg: MessageParam): string {
  const label = msg.role === 'user' ? '── 用户 ──' : '── 助手 ──';
  const lines: string[] = [label];

  if (typeof msg.content === 'string') {
    lines.push(msg.content);
  } else if (Array.isArray(msg.content)) {
    for (const block of msg.content as any[]) {
      if (block.type === 'text' && block.text) {
        lines.push(block.text);
      } else if (block.type === 'tool_use') {
        lines.push(`[工具调用] ${block.name}(${formatArgs(block.input)})`);
      } else if (block.type === 'tool_result') {
        const isError = (block as any).is_error;
        const prefix = isError ? '[工具结果-错误]' : '[工具结果]';
        const content = typeof block.content === 'string' ? block.content : JSON.stringify(block.content);
        lines.push(`${prefix} ${content}`);
      }
    }
  }

  return lines.join('\n');
}

function formatArgs(input: any): string {
  if (!input || typeof input !== 'object') return '';
  const pairs = Object.entries(input)
    .map(([k, v]) => {
      const val = typeof v === 'string' ? v : JSON.stringify(v);
      const short = val.length > 60 ? val.slice(0, 60) + '...' : val;
      return `${k}=${short}`;
    });
  return pairs.join(', ');
}

function extractText(content: MessageParam['content']): string {
  if (typeof content === 'string') return content;
  if (!Array.isArray(content)) return '';
  return (content as any[])
    .map((b: any) => {
      if (b.type === 'text') return b.text || '';
      if (b.type === 'tool_use') return `[${b.name}]`;
      if (b.type === 'tool_result') return typeof b.content === 'string' ? b.content : '';
      return '';
    })
    .filter(Boolean)
    .join(' ');
}
