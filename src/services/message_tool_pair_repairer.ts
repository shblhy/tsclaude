/**
 * MessageToolPairRepairer
 *
 * 对应 Claude Code 的 ensureToolResultPairing 逻辑
 * 确保消息序列中每个 tool_use 调用都有对应的 tool_result 响应
 */

export enum RepairAction {
  INSERT_PLACEHOLDER = 'INSERT_PLACEHOLDER',
  REMOVE_ORPHAN = 'REMOVE_ORPHAN',
}

export interface RepairActionRecord {
  type: RepairAction;
  toolUseId: string;
  toolName?: string;
}

export interface RepairReport {
  repaired: Message[];
  actions: RepairActionRecord[];
}

interface ContentBlock {
  type: string;
  id?: string;
  name?: string;
  input?: unknown;
  tool_use_id?: string;
  content?: string;
}

interface Message {
  role: 'user' | 'assistant';
  content: string | ContentBlock[];
}

export class MessageToolPairRepairer {
  repair(messages: Message[]): RepairReport {
    const actions: RepairActionRecord[] = [];
    const result: Message[] = [];

    for (const msg of messages) {
      result.push(msg);

      if (msg.role === 'assistant' && Array.isArray(msg.content)) {
        const toolUseBlocks = msg.content.filter(
          (b): b is ContentBlock & { type: 'tool_use'; id: string; name: string } =>
            b.type === 'tool_use' && typeof b.id === 'string'
        );

        if (toolUseBlocks.length === 0) continue;

        // Look ahead: find which tool_use ids are covered by subsequent user messages
        const coveredIds = new Set<string>();
        for (const m of messages) {
          if (m.role === 'user' && Array.isArray(m.content)) {
            for (const b of m.content) {
              if (b.type === 'tool_result' && b.tool_use_id) {
                coveredIds.add(b.tool_use_id);
              }
            }
          }
        }

        // Insert placeholder for any uncovered tool_use
        const uncovered = toolUseBlocks.filter((b) => !coveredIds.has(b.id));
        if (uncovered.length > 0) {
          const placeholderContent: ContentBlock[] = uncovered.map((b) => ({
            type: 'tool_result',
            tool_use_id: b.id,
            content: '[placeholder: no result recorded]',
          }));
          result.push({ role: 'user', content: placeholderContent });
          for (const b of uncovered) {
            actions.push({
              type: RepairAction.INSERT_PLACEHOLDER,
              toolUseId: b.id,
              toolName: b.name,
            });
          }
        }
      }
    }

    return { repaired: result, actions };
  }

  isHealthy(messages: Message[]): boolean {
    return this.countDanglingToolUse(messages) === 0;
  }

  countDanglingToolUse(messages: Message[]): number {
    const usedIds = new Set<string>();
    for (const msg of messages) {
      if (msg.role === 'user' && Array.isArray(msg.content)) {
        for (const b of msg.content) {
          if (b.type === 'tool_result' && b.tool_use_id) {
            usedIds.add(b.tool_use_id);
          }
        }
      }
    }

    let dangling = 0;
    for (const msg of messages) {
      if (msg.role === 'assistant' && Array.isArray(msg.content)) {
        for (const b of msg.content) {
          if (b.type === 'tool_use' && b.id && !usedIds.has(b.id)) {
            dangling++;
          }
        }
      }
    }
    return dangling;
  }
}
