/**
 * 第3层：业务逻辑层 - AI 对话摘要服务
 *
 * 为 /summarize 命令提供支持：
 * - 构建摘要 prompt（让 AI 总结对话）
 * - 提取对话文本内容
 * - 将摘要替换为压缩历史
 * - 估算 token 节省量
 */

import type { MessageParam } from '@anthropic-ai/sdk/resources.js';

export interface TokenSavings {
  originalChars: number;
  summaryChars: number;
  savedChars: number;
  savedPercent: number;
}

export class SummarizeService {
  /**
   * 构建用于 API 调用的摘要 prompt
   * 将对话历史拼接为文本，让 AI 生成摘要
   */
  static buildSummarizePrompt(messages: MessageParam[]): string {
    if (messages.length === 0) {
      return '当前对话为空，无内容可总结。';
    }

    const textContent = this.extractTextContent(messages);

    return [
      '请用简洁的中文总结以下对话的关键内容。包括：',
      '1. 用户的主要请求和目标',
      '2. 完成了哪些重要操作（文件修改、代码变更等）',
      '3. 当前状态和待办事项（如有）',
      '',
      '要求：',
      '- 控制在 200 字以内',
      '- 突出关键决策和结果',
      '- 忽略寒暄和重复内容',
      '',
      '---',
      '对话内容：',
      textContent,
    ].join('\n');
  }

  /**
   * 从 MessageParam 数组提取纯文本内容
   */
  static extractTextContent(messages: MessageParam[]): string {
    const parts: string[] = [];

    for (const msg of messages) {
      const role = msg.role === 'user' ? '用户' : '助手';

      if (typeof msg.content === 'string') {
        parts.push(`[${role}] ${msg.content}`);
      } else if (Array.isArray(msg.content)) {
        for (const block of msg.content) {
          if (typeof block === 'string') {
            parts.push(`[${role}] ${block}`);
          } else if ('text' in block && typeof block.text === 'string') {
            parts.push(`[${role}] ${block.text}`);
          } else if ('type' in block && block.type === 'tool_use') {
            parts.push(`[${role}:工具] ${(block as any).name}(${JSON.stringify((block as any).input).slice(0, 100)})`);
          }
          // tool_result 跳过（内容通常很长）
        }
      }
    }

    return parts.join('\n');
  }

  /**
   * 将摘要文本转换为压缩的消息历史
   * 用 2 条消息替代整个历史
   */
  static createSummaryMessages(summary: string): MessageParam[] {
    return [
      {
        role: 'user' as const,
        content: '[系统] 以下是之前对话的摘要，请基于此上下文继续对话。',
      },
      {
        role: 'assistant' as const,
        content: `好的，我已了解之前的对话内容。以下是摘要：\n\n${summary}\n\n请继续提问或指示。`,
      },
    ];
  }

  /**
   * 估算 token 节省量
   */
  static estimateTokenSavings(original: MessageParam[], summary: string): TokenSavings {
    const originalChars = this.countChars(original);
    const summaryMessages = this.createSummaryMessages(summary);
    const summaryChars = this.countChars(summaryMessages);
    const savedChars = Math.max(0, originalChars - summaryChars);
    const savedPercent = originalChars > 0
      ? Math.round((savedChars / originalChars) * 100)
      : 0;

    return { originalChars, summaryChars, savedChars, savedPercent };
  }

  /**
   * 格式化节省报告
   */
  static formatSavingsReport(savings: TokenSavings): string {
    return [
      `原始: ~${savings.originalChars} 字符`,
      `摘要: ~${savings.summaryChars} 字符`,
      `节省: ~${savings.savedChars} 字符 (${savings.savedPercent}%)`,
    ].join(' | ');
  }

  private static countChars(messages: MessageParam[]): number {
    let chars = 0;
    for (const msg of messages) {
      if (typeof msg.content === 'string') {
        chars += msg.content.length;
      } else if (Array.isArray(msg.content)) {
        chars += JSON.stringify(msg.content).length;
      }
    }
    return chars;
  }
}
