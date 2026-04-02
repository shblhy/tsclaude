/**
 * 第4层：工具层 - AskUser 工具
 *
 * 对应 Claude Code 的 AskUserQuestionTool
 * 让 AI 能在执行过程中主动向用户提问
 *
 * 使用场景：
 * - 需要用户确认模糊指令
 * - 提供多个方案让用户选择
 * - 收集必要的上下文信息
 *
 * 在 tsclaude 中，此工具通过 QueryEngine 的 yield 机制实现：
 * 工具返回包含问题的 content，REPL 层拦截并展示给用户，
 * 用户的回答作为工具结果返回给模型。
 */
import type { Tool, ToolResult } from './base.js';

export interface AskUserOption {
  label: string;
  value: string;
}

export class AskUserTool implements Tool {
  readonly name = 'AskUser';
  readonly description =
    'Ask the user a question to gather information, clarify ambiguity, or let them choose between options. ' +
    'Use when you need user input before proceeding. The user can select from provided options or type a free-form answer.';

  readonly inputSchema = {
    type: 'object' as const,
    properties: {
      question: {
        type: 'string',
        description: 'The question to ask the user',
      },
      options: {
        type: 'array',
        description: 'Optional list of choices. Each option has a label (displayed) and value (returned). User can always provide free-form text instead.',
        items: {
          type: 'object',
          properties: {
            label: { type: 'string', description: 'Display text for this option' },
            value: { type: 'string', description: 'Value returned if selected' },
          },
          required: ['label', 'value'],
        },
      },
    },
    required: ['question'],
  };

  isReadOnly(): boolean { return true; }
  isConcurrencySafe(): boolean { return false; }

  describeAction(input: Record<string, unknown>): string {
    return `询问用户: ${String(input['question'] ?? '').slice(0, 100)}`;
  }

  /** 格式化问题文本（用于终端显示） */
  formatQuestion(question: string, options: AskUserOption[] | undefined): string {
    const lines = [question];
    if (options && options.length > 0) {
      lines.push('');
      for (let i = 0; i < options.length; i++) {
        lines.push(`  ${i + 1}) ${options[i].label}`);
      }
      lines.push('');
      lines.push('输入数字选择，或直接输入自定义回答:');
    }
    return lines.join('\n');
  }

  /** 解析用户回答：数字→选项值，标签匹配→选项值，其他→原文 */
  parseAnswer(answer: string, options: AskUserOption[] | undefined): string {
    if (!options || options.length === 0) return answer;

    const trimmed = answer.trim();

    // 数字选择
    const num = parseInt(trimmed, 10);
    if (!isNaN(num) && num >= 1 && num <= options.length) {
      return options[num - 1].value;
    }

    // 标签匹配（不区分大小写）
    const lower = trimmed.toLowerCase();
    for (const opt of options) {
      if (opt.label.toLowerCase() === lower) {
        return opt.value;
      }
    }

    // 自由文本
    return answer;
  }

  /**
   * execute 返回包含格式化问题的结果
   *
   * 在 QueryEngine 中，AskUser 工具被特殊处理：
   * 1. 工具返回格式化的问题文本
   * 2. REPL 层检测到 AskUser 结果，向用户展示问题并等待输入
   * 3. 用户回答替换原始工具结果，反馈给模型
   */
  execute(input: Record<string, unknown>): ToolResult {
    const question = String(input['question'] ?? '');
    const rawOptions = input['options'] as AskUserOption[] | undefined;
    const options = Array.isArray(rawOptions) ? rawOptions : undefined;

    const formatted = this.formatQuestion(question, options);

    return {
      content: `[ASKUSER]\n${formatted}`,
      isError: false,
    };
  }
}
