/**
 * ToolCallValidator - 工具调用校验器
 *
 * 验证 AI 返回的工具调用结构是否合法，
 * 支持工具白名单检查和字段格式验证。
 */
export interface ToolCall {
  name: string;
  input: Record<string, unknown>;
}

export interface ValidationResult {
  valid: boolean;
  error?: string;
}

export class ToolCallValidator {
  private allowlist: string[] | null;

  constructor(allowlist?: string[]) {
    this.allowlist = allowlist ?? null;
  }

  validate(toolCall: ToolCall): ValidationResult {
    if (!toolCall.name && toolCall.name !== '') {
      return { valid: false, error: 'Missing required field: name' };
    }
    if (!('name' in toolCall)) {
      return { valid: false, error: 'Missing required field: name' };
    }
    if (typeof toolCall.name !== 'string' || toolCall.name.trim() === '') {
      return { valid: false, error: 'Field name must be a non-empty string' };
    }
    if (!('input' in toolCall)) {
      return { valid: false, error: 'Missing required field: input' };
    }
    if (typeof toolCall.input !== 'object' || toolCall.input === null || Array.isArray(toolCall.input)) {
      return { valid: false, error: 'Field input must be an object' };
    }
    return { valid: true };
  }

  isAllowedTool(name: string): boolean {
    if (this.allowlist === null) return true;
    return this.allowlist.includes(name);
  }

  validateAndCheck(toolCall: ToolCall): ValidationResult {
    const structResult = this.validate(toolCall);
    if (!structResult.valid) return structResult;

    if (!this.isAllowedTool(toolCall.name)) {
      return { valid: false, error: `Tool "${toolCall.name}" is not allowed` };
    }

    return { valid: true };
  }
}
