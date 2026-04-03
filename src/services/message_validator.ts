/**
 * 第3层：服务层 - 消息验证器
 *
 * 验证消息格式是否符合 Anthropic API 规范：
 * - role 必须是 'user' 或 'assistant'
 * - content 不能为空
 * - 消息角色必须交替
 * - content blocks 格式正确
 */
import type { MessageParam } from '@anthropic-ai/sdk/resources.js';

export interface ValidationResult {
  isValid: boolean;
  errors: string[];
}

export class MessageValidator {
  validate(message: MessageParam): ValidationResult {
    const errors: string[] = [];

    if (!message.role || (message.role !== 'user' && message.role !== 'assistant')) {
      errors.push(`Invalid role: ${message.role}`);
    }

    if (!message.content) {
      errors.push('Content is required');
    } else if (typeof message.content === 'string') {
      if (message.content.trim().length === 0) {
        errors.push('Content cannot be empty');
      }
    } else if (Array.isArray(message.content)) {
      if (message.content.length === 0) {
        errors.push('Content blocks cannot be empty');
      }
      for (let i = 0; i < message.content.length; i++) {
        const block = message.content[i] as any;
        if (!block.type) {
          errors.push(`Block ${i}: missing type`);
        }
      }
    }

    return {
      isValid: errors.length === 0,
      errors,
    };
  }

  validateArray(messages: MessageParam[]): ValidationResult {
    const errors: string[] = [];

    if (messages.length === 0) {
      return { isValid: true, errors: [] };
    }

    for (let i = 0; i < messages.length; i++) {
      const result = this.validate(messages[i]);
      if (!result.isValid) {
        errors.push(`Message ${i}: ${result.errors.join(', ')}`);
      }
    }

    for (let i = 1; i < messages.length; i++) {
      if (messages[i].role === messages[i - 1].role) {
        errors.push(`Message ${i}: role alternation violated (${messages[i].role} follows ${messages[i - 1].role})`);
      }
    }

    return {
      isValid: errors.length === 0,
      errors,
    };
  }
}
