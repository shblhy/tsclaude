/**
 * 第3层：业务逻辑层 - ToolCallPairValidator
 *
 * 核心职责：
 * - 验证对话消息中 tool_use / tool_result 配对完整性
 * - 检测未配对的 tool_use（缺少对应 tool_result）
 * - 检测孤儿 tool_result（找不到对应的 tool_use）
 */

export interface ToolUseBlock {
  type: 'tool_use';
  id: string;
  name: string;
  input: unknown;
}

export interface ToolResultBlock {
  type: 'tool_result';
  tool_use_id: string;
  content: unknown;
}

export interface ConversationMessage {
  role: string;
  content: Array<ToolUseBlock | ToolResultBlock | { type: string }>;
}

export interface ValidationResult {
  valid: boolean;
  pairedCount: number;
  unpaired: ToolUseBlock[];
  orphaned: ToolResultBlock[];
  summary: string;
}

export class ToolCallPairValidator {
  /**
   * 验证消息序列中 tool_use/tool_result 配对的完整性
   */
  validate(messages: ConversationMessage[]): ValidationResult {
    const toolUses = new Map<string, ToolUseBlock>();
    const toolResults = new Map<string, ToolResultBlock>();

    for (const message of messages) {
      if (!Array.isArray(message.content)) continue;

      for (const block of message.content) {
        if (block.type === 'tool_use') {
          const tu = block as ToolUseBlock;
          toolUses.set(tu.id, tu);
        } else if (block.type === 'tool_result') {
          const tr = block as ToolResultBlock;
          toolResults.set(tr.tool_use_id, tr);
        }
      }
    }

    const unpaired: ToolUseBlock[] = [];
    let pairedCount = 0;

    for (const [id, tu] of toolUses) {
      if (toolResults.has(id)) {
        pairedCount++;
      } else {
        unpaired.push(tu);
      }
    }

    const orphaned: ToolResultBlock[] = [];
    for (const [id, tr] of toolResults) {
      if (!toolUses.has(id)) {
        orphaned.push(tr);
      }
    }

    const valid = unpaired.length === 0 && orphaned.length === 0;

    const parts: string[] = [`paired=${pairedCount}`];
    if (unpaired.length > 0) parts.push(`unpaired=${unpaired.length}`);
    if (orphaned.length > 0) parts.push(`orphaned=${orphaned.length}`);
    const summary = parts.join(', ');

    return { valid, pairedCount, unpaired, orphaned, summary };
  }
}
