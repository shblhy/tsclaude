/**
 * 第3层：业务逻辑层 - 消息规范化器
 *
 * 对应 Claude Code 的 normalizeMessagesForAPI() 和 ensureToolResultPairing()。
 * 功能：
 * 1. 移除孤立的 tool_result（无对应 tool_use）
 * 2. 为未配对的 tool_use 插入 stub tool_result
 * 3. 合并相邻的相同角色消息（避免 API 报错）
 */

/** 工具调用块（assistant 消息中） */
interface ToolUseBlock {
  type: 'tool_use';
  id: string;
  name: string;
  input: Record<string, unknown>;
}

/** 工具结果块（user 消息中） */
interface ToolResultBlock {
  type: 'tool_result';
  tool_use_id: string;
  content: string;
}

type ContentBlock = ToolUseBlock | ToolResultBlock | { type: string; [k: string]: unknown };

export interface NormalizedMessage {
  role: 'user' | 'assistant';
  content: string | ContentBlock[];
}

/**
 * MessageNormalizer
 *
 * normalize() 实现 Claude API 消息规范化管线：
 *   1. 收集全部 tool_use IDs
 *   2. 收集全部 tool_result IDs
 *   3. 移除孤立 tool_result（有 result 但无 use）
 *   4. 为孤立 tool_use 追加 stub tool_result 消息
 *   5. 合并相邻同角色文本消息
 */
export class MessageNormalizer {
  normalize(messages: NormalizedMessage[]): NormalizedMessage[] {
    if (messages.length === 0) return [];

    // Step 1: collect tool_use IDs
    const toolUseIds = this.extractToolUseIds(messages);
    const toolResultIds = this.extractToolResultIds(messages);

    const toolUseSet = new Set(toolUseIds);
    const toolResultSet = new Set(toolResultIds);

    // Step 2: strip orphan tool_result blocks (no matching tool_use)
    let normalized = messages.map(msg => {
      if (msg.role !== 'user' || !Array.isArray(msg.content)) return msg;
      const filtered = (msg.content as ContentBlock[]).filter(block => {
        if (block.type !== 'tool_result') return true;
        const b = block as ToolResultBlock;
        return toolUseSet.has(b.tool_use_id);
      });
      if (filtered.length === 0) return null; // whole message becomes empty
      return { ...msg, content: filtered };
    }).filter((m): m is NormalizedMessage => m !== null);

    // Step 3: insert stub tool_result for unmatched tool_use
    const missingResults = toolUseIds.filter(id => !toolResultSet.has(id));
    if (missingResults.length > 0) {
      const stubBlocks: ToolResultBlock[] = missingResults.map(id => ({
        type: 'tool_result',
        tool_use_id: id,
        content: '[No result recorded]',
      }));
      normalized = [...normalized, { role: 'user', content: stubBlocks }];
    }

    // Step 4: collapse consecutive same-role text messages
    normalized = this._collapseConsecutive(normalized);

    return normalized;
  }

  /**
   * 提取所有 assistant 消息中的 tool_use id 列表（保持原始顺序）
   */
  extractToolUseIds(messages: NormalizedMessage[]): string[] {
    const ids: string[] = [];
    for (const msg of messages) {
      if (msg.role !== 'assistant' || !Array.isArray(msg.content)) continue;
      for (const block of msg.content as ContentBlock[]) {
        if (block.type === 'tool_use') {
          ids.push((block as ToolUseBlock).id);
        }
      }
    }
    return ids;
  }

  /**
   * 提取所有 user 消息中的 tool_result tool_use_id 列表
   */
  extractToolResultIds(messages: NormalizedMessage[]): string[] {
    const ids: string[] = [];
    for (const msg of messages) {
      if (msg.role !== 'user' || !Array.isArray(msg.content)) continue;
      for (const block of msg.content as ContentBlock[]) {
        if (block.type === 'tool_result') {
          ids.push((block as ToolResultBlock).tool_use_id);
        }
      }
    }
    return ids;
  }

  /** 合并相邻的相同角色纯文本消息 */
  private _collapseConsecutive(messages: NormalizedMessage[]): NormalizedMessage[] {
    const result: NormalizedMessage[] = [];
    for (const msg of messages) {
      const last = result[result.length - 1];
      if (
        last &&
        last.role === msg.role &&
        typeof last.content === 'string' &&
        typeof msg.content === 'string'
      ) {
        result[result.length - 1] = {
          role: last.role,
          content: `${last.content}\n${msg.content}`,
        };
      } else {
        result.push(msg);
      }
    }
    return result;
  }
}
