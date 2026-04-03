/**
 * 第2层：工具层 - 工具调用解析器
 *
 * 核心职责：
 * - 解析工具调用块
 * - 验证工具调用结构
 * - 提取工具调用列表
 */

export interface ToolCall {
  id: string;
  name: string;
  input: any;
}

export interface ContentBlock {
  type: string;
  [key: string]: any;
}

export class ToolCallParser {
  parse(block: ContentBlock): ToolCall | null {
    if (block.type !== 'tool_use') {
      return null;
    }

    return {
      id: block.id,
      name: block.name,
      input: block.input,
    };
  }

  validate(call: ToolCall): boolean {
    return !!(call.id && call.name && call.input !== undefined);
  }

  extractAll(blocks: ContentBlock[]): ToolCall[] {
    const calls: ToolCall[] = [];

    for (const block of blocks) {
      const call = this.parse(block);
      if (call && this.validate(call)) {
        calls.push(call);
      }
    }

    return calls;
  }
}
