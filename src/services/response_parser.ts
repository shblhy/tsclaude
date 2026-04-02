/**
 * 第3层：服务层 - API 响应解析器
 *
 * 解析 Claude API 响应为结构化数据：
 * - 提取文本内容（多段拼接）
 * - 提取工具调用列表
 * - 停止原因、用量统计
 * - 容错处理缺失字段
 */

export interface TextBlock {
  type: 'text';
  text: string;
}

export interface ToolUseBlock {
  type: 'tool_use';
  id: string;
  name: string;
  input: Record<string, unknown>;
}

export interface ParsedResponse {
  id: string;
  text: string;
  toolCalls: ToolUseBlock[];
  hasToolUse: boolean;
  stopReason: string;
  inputTokens: number;
  outputTokens: number;
}

export class ResponseParser {
  /** 解析完整的 API 响应 */
  static parse(response: {
    id?: string;
    content?: Array<{ type: string; [key: string]: any }>;
    stop_reason?: string;
    usage?: { input_tokens?: number; output_tokens?: number };
  }): ParsedResponse {
    const content = response.content ?? [];

    return {
      id: response.id ?? '',
      text: this.extractText(content),
      toolCalls: this.extractToolCalls(content),
      hasToolUse: content.some(b => b.type === 'tool_use'),
      stopReason: response.stop_reason ?? '',
      inputTokens: response.usage?.input_tokens ?? 0,
      outputTokens: response.usage?.output_tokens ?? 0,
    };
  }

  /** 从内容块数组提取所有文本，拼接为单个字符串 */
  static extractText(blocks: Array<{ type: string; text?: string }>): string {
    return blocks
      .filter(b => b.type === 'text' && typeof b.text === 'string')
      .map(b => b.text!)
      .join('');
  }

  /** 从内容块数组提取所有工具调用 */
  static extractToolCalls(blocks: Array<{ type: string; [key: string]: any }>): ToolUseBlock[] {
    return blocks
      .filter(b => b.type === 'tool_use')
      .map(b => ({
        type: 'tool_use' as const,
        id: b.id ?? '',
        name: b.name ?? '',
        input: b.input ?? {},
      }));
  }
}
