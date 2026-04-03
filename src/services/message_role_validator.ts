/**
 * 第3层：服务层 - 消息角色验证器
 *
 * 对应 Claude Code 的 normalizeMessagesForAPI + ensureToolResultPairing
 * 验证消息数组中角色合法性，检测缺失 tool_result 配对等问题
 */

export type IssueCode =
  | 'CONSECUTIVE_SAME_ROLE'
  | 'FIRST_MESSAGE_NOT_USER'
  | 'INVALID_ROLE'
  | 'MISSING_TOOL_RESULT'
  | 'EMPTY_CONTENT';

export interface ValidationIssue {
  code: IssueCode;
  messageIndex: number;
  detail: string;
}

export interface ValidationResult {
  isValid: boolean;
  issues: ValidationIssue[];
}

interface Message {
  role: string;
  content: unknown;
}

const VALID_ROLES = new Set(['user', 'assistant']);

export class MessageRoleValidator {
  validate(messages: Message[]): ValidationResult {
    const issues: ValidationIssue[] = [];

    if (messages.length === 0) return { isValid: true, issues: [] };

    for (let i = 0; i < messages.length; i++) {
      const msg = messages[i];

      // invalid role
      if (!VALID_ROLES.has(msg.role)) {
        issues.push({
          code: 'INVALID_ROLE',
          messageIndex: i,
          detail: `Role "${msg.role}" is not valid`,
        });
      }

      // first message must be user
      if (i === 0 && msg.role !== 'user') {
        issues.push({
          code: 'FIRST_MESSAGE_NOT_USER',
          messageIndex: i,
          detail: 'First message must have role "user"',
        });
      }

      // consecutive same role
      if (i > 0 && msg.role === messages[i - 1].role) {
        issues.push({
          code: 'CONSECUTIVE_SAME_ROLE',
          messageIndex: i,
          detail: `Consecutive messages with same role "${msg.role}"`,
        });
      }

      // empty content
      if (
        msg.content === '' ||
        msg.content === null ||
        msg.content === undefined
      ) {
        issues.push({
          code: 'EMPTY_CONTENT',
          messageIndex: i,
          detail: 'Message has empty content',
        });
      }

      // tool_use without following tool_result
      if (msg.role === 'assistant' && Array.isArray(msg.content)) {
        const toolUseIds = (msg.content as Array<Record<string, unknown>>)
          .filter(b => b.type === 'tool_use')
          .map(b => b.id as string);

        if (toolUseIds.length > 0) {
          const nextMsg = messages[i + 1];
          if (!nextMsg || nextMsg.role !== 'user') {
            for (const id of toolUseIds) {
              issues.push({
                code: 'MISSING_TOOL_RESULT',
                messageIndex: i,
                detail: `No tool_result found for tool_use id "${id}"`,
              });
            }
          } else if (Array.isArray(nextMsg.content)) {
            const resultIds = new Set(
              (nextMsg.content as Array<Record<string, unknown>>)
                .filter(b => b.type === 'tool_result')
                .map(b => b.tool_use_id as string),
            );
            for (const id of toolUseIds) {
              if (!resultIds.has(id)) {
                issues.push({
                  code: 'MISSING_TOOL_RESULT',
                  messageIndex: i,
                  detail: `No tool_result found for tool_use id "${id}"`,
                });
              }
            }
          } else {
            for (const id of toolUseIds) {
              issues.push({
                code: 'MISSING_TOOL_RESULT',
                messageIndex: i,
                detail: `No tool_result found for tool_use id "${id}"`,
              });
            }
          }
        }
      }
    }

    return { isValid: issues.length === 0, issues };
  }

  countRoles(messages: Message[]): Record<string, number> {
    const counts: Record<string, number> = {};
    for (const msg of messages) {
      counts[msg.role] = (counts[msg.role] ?? 0) + 1;
    }
    return counts;
  }

  isProperlyAlternating(messages: Message[]): boolean {
    const result = this.validate(messages);
    return (
      result.isValid ||
      !result.issues.some(
        i => i.code === 'CONSECUTIVE_SAME_ROLE' || i.code === 'FIRST_MESSAGE_NOT_USER',
      )
    );
  }
}
