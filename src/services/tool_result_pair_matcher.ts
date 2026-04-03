/**
 * ToolResultPairMatcher - 工具调用与结果配对修补器
 *
 * 确保对话历史中每个 tool_use 都有对应的 tool_result
 * 对应 Claude Code 的 ensureToolResultPairing 逻辑
 * 修复不完整的工具对话，防止 API 拒绝请求
 */

export interface Message {
  role: string;
  content: string | ContentBlock[];
}

export interface ContentBlock {
  type: string;
  id?: string;
  name?: string;
  input?: unknown;
  tool_use_id?: string;
  content?: unknown;
  text?: string;
}

export class ToolResultPairMatcher {
  /** 检查消息列表中所有工具调用是否都有对应结果 */
  isWellPaired(messages: Message[]): boolean {
    const callIds = new Set(this.extractCallIds(messages));
    const resultIds = new Set(this.extractResultIds(messages));

    for (const id of callIds) {
      if (!resultIds.has(id)) return false;
    }
    return true;
  }

  /** 找出没有对应结果的工具调用 ID */
  findUnpairedCalls(messages: Message[]): string[] {
    const callIds = this.extractCallIds(messages);
    const resultIds = new Set(this.extractResultIds(messages));
    return callIds.filter(id => !resultIds.has(id));
  }

  /** 找出没有对应调用的结果 ID（孤立结果） */
  findOrphanedResults(messages: Message[]): string[] {
    const callIds = new Set(this.extractCallIds(messages));
    const resultIds = this.extractResultIds(messages);
    return resultIds.filter(id => !callIds.has(id));
  }

  /** 修复不完整的配对，为未配对的调用注入桩结果 */
  repairPairing(messages: Message[]): Message[] {
    const unpaired = this.findUnpairedCalls(messages);
    if (unpaired.length === 0) return messages;

    const stubResults: ContentBlock[] = unpaired.map(id => ({
      type: 'tool_result',
      tool_use_id: id,
      content: '[Tool execution result unavailable]',
    }));

    return [
      ...messages,
      { role: 'user', content: stubResults },
    ];
  }

  /** 提取所有 tool_use 块的 ID */
  extractCallIds(messages: Message[]): string[] {
    const ids: string[] = [];
    for (const msg of messages) {
      if (!Array.isArray(msg.content)) continue;
      for (const block of msg.content) {
        if (block.type === 'tool_use' && block.id) {
          ids.push(block.id);
        }
      }
    }
    return ids;
  }

  private extractResultIds(messages: Message[]): string[] {
    const ids: string[] = [];
    for (const msg of messages) {
      if (!Array.isArray(msg.content)) continue;
      for (const block of msg.content) {
        if (block.type === 'tool_result' && block.tool_use_id) {
          ids.push(block.tool_use_id);
        }
      }
    }
    return ids;
  }
}
