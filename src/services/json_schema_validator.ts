/**
 * JsonSchemaValidator - 简易 JSON Schema 验证器
 *
 * 实现 JSON Schema 的核心子集验证：
 * type 检查（string/number/boolean/array/object）、
 * required 字段检查、enum 枚举约束。
 */
export interface SimpleSchema {
  type: string;
  required?: string[];
  enum?: unknown[];
}

export interface SchemaValidationResult {
  valid: boolean;
  error?: string;
}

export class JsonSchemaValidator {
  validate(value: unknown, schema: SimpleSchema): SchemaValidationResult {
    // Type check
    const typeError = this.checkType(value, schema.type);
    if (typeError) {
      return { valid: false, error: typeError };
    }

    // Required fields check (only for objects)
    if (schema.required && schema.type === 'object') {
      const obj = value as Record<string, unknown>;
      for (const field of schema.required) {
        if (!(field in obj)) {
          return { valid: false, error: `Missing required field: ${field}` };
        }
      }
    }

    // Enum check
    if (schema.enum !== undefined) {
      if (!schema.enum.includes(value)) {
        return { valid: false, error: `Value must be one of: ${schema.enum.join(', ')}` };
      }
    }

    return { valid: true };
  }

  private checkType(value: unknown, type: string): string | null {
    switch (type) {
      case 'string':
        if (typeof value !== 'string') return `Expected string, got ${typeof value}`;
        break;
      case 'number':
        if (typeof value !== 'number') return `Expected number, got ${typeof value}`;
        break;
      case 'boolean':
        if (typeof value !== 'boolean') return `Expected boolean, got ${typeof value}`;
        break;
      case 'array':
        if (!Array.isArray(value)) return `Expected array`;
        break;
      case 'object':
        if (value === null || Array.isArray(value) || typeof value !== 'object') {
          return `Expected object`;
        }
        break;
    }
    return null;
  }
}
