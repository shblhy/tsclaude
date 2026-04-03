/**
 * 第3层：服务层 - 会话恢复验证器
 *
 * 对应 Claude Code 的会话恢复时的一致性检查
 * 检测悬挂工具调用、截断的 assistant 消息、空会话等问题
 */

export enum ResumptionIssue {
  EMPTY_CONVERSATION = "EMPTY_CONVERSATION",
  FIRST_MESSAGE_NOT_USER = "FIRST_MESSAGE_NOT_USER",
  DANGLING_TOOL_USE = "DANGLING_TOOL_USE",
  TRUNCATED_ASSISTANT = "TRUNCATED_ASSISTANT",
}

export interface ResumptionIssueRecord {
  type: ResumptionIssue;
  messageIndex?: number;
  detail?: string;
}

type MessageContent = string | Array<{ type: string; id?: string; tool_use_id?: string; content?: unknown }>;

interface Message {
  role: string;
  content: MessageContent;
}

function getContentBlocks(content: MessageContent): Array<{ type: string; id?: string; tool_use_id?: string }> {
  if (typeof content === "string") return [];
  return content;
}

export class ConversationResumptionValidator {
  validate(messages: Message[]): ResumptionIssueRecord[] {
    const issues: ResumptionIssueRecord[] = [];

    if (messages.length === 0) {
      issues.push({ type: ResumptionIssue.EMPTY_CONVERSATION });
      return issues;
    }

    // First message must be user
    if (messages[0].role !== "user") {
      issues.push({ type: ResumptionIssue.FIRST_MESSAGE_NOT_USER, messageIndex: 0 });
    }

    // Collect all tool_use ids and tool_result ids
    const toolUseIds = new Set<string>();
    const toolResultIds = new Set<string>();

    for (const msg of messages) {
      const blocks = getContentBlocks(msg.content);
      for (const block of blocks) {
        if (block.type === "tool_use" && block.id) {
          toolUseIds.add(block.id);
        }
        if (block.type === "tool_result" && block.tool_use_id) {
          toolResultIds.add(block.tool_use_id);
        }
      }
    }

    // Check for dangling tool_use (no corresponding result)
    for (let i = 0; i < messages.length; i++) {
      const msg = messages[i];
      const blocks = getContentBlocks(msg.content);
      for (const block of blocks) {
        if (block.type === "tool_use" && block.id && !toolResultIds.has(block.id)) {
          issues.push({ type: ResumptionIssue.DANGLING_TOOL_USE, messageIndex: i });
        }
      }
    }

    // Check for truncated assistant (last message is assistant with empty content)
    const last = messages[messages.length - 1];
    if (last.role === "assistant") {
      const isEmpty =
        (typeof last.content === "string" && last.content.trim() === "") ||
        (Array.isArray(last.content) && last.content.length === 0);
      if (isEmpty) {
        issues.push({ type: ResumptionIssue.TRUNCATED_ASSISTANT, messageIndex: messages.length - 1 });
      }
    }

    return issues;
  }

  canResume(messages: Message[]): boolean {
    const issues = this.validate(messages);
    return issues.length === 0;
  }

  repair(messages: Message[]): Message[] {
    let result = [...messages];

    // Remove truncated empty assistant at end
    while (result.length > 0) {
      const last = result[result.length - 1];
      if (last.role === "assistant") {
        const isEmpty =
          (typeof last.content === "string" && last.content.trim() === "") ||
          (Array.isArray(last.content) && last.content.length === 0);
        if (isEmpty) {
          result = result.slice(0, -1);
          continue;
        }
      }
      break;
    }

    // Remove dangling tool_use at end (assistant with only tool_use blocks that have no results)
    while (result.length > 0) {
      const last = result[result.length - 1];
      if (last.role === "assistant") {
        const blocks = getContentBlocks(last.content);
        const toolResultIds = new Set<string>();
        // Collect results from following messages (none, since it's the last)
        const hasDangling = blocks.some(
          (b) => b.type === "tool_use" && b.id && !toolResultIds.has(b.id)
        );
        if (hasDangling) {
          result = result.slice(0, -1);
          continue;
        }
      }
      break;
    }

    return result;
  }

  issueCount(issues: ResumptionIssueRecord[]): number {
    return issues.length;
  }

  summarize(issues: ResumptionIssueRecord[]): string {
    if (issues.length === 0) return "No issues found.";
    return issues.map((i) => `[${i.type}]${i.messageIndex !== undefined ? ` at message ${i.messageIndex}` : ""}${i.detail ? `: ${i.detail}` : ""}`).join("; ");
  }
}
