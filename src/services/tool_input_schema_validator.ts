/**
 * 第3层：业务逻辑层 - 工具输入 JSON Schema 校验器
 *
 * 轻量级 JSON Schema 校验，支持：
 * - type 检查（string/number/boolean/object/array）
 * - required 字段检查
 * - 嵌套 object 递归校验
 * - array items 类型校验
 * - enum 值校验
 *
 * 无外部依赖，专为工具调用参数校验设计。
 */

export interface ValidationError {
  /** 字段路径，如 "opts.flag" 或 "tags[1]" */
  path: string;
  /** 错误描述 */
  message: string;
}

type JsonSchema = {
  type?: string;
  properties?: Record<string, JsonSchema>;
  required?: string[];
  items?: JsonSchema;
  enum?: unknown[];
};

export class ToolInputSchemaValidator {
  /**
   * 校验输入对象是否符合 schema。
   * @returns 错误列表，空数组表示合法
   */
  validate(input: unknown, schema: JsonSchema): ValidationError[] {
    return this._validate(input, schema, '');
  }

  /** 快捷方法：是否校验通过 */
  isValid(input: unknown, schema: JsonSchema): boolean {
    return this.validate(input, schema).length === 0;
  }

  private _validate(value: unknown, schema: JsonSchema, path: string): ValidationError[] {
    const errors: ValidationError[] = [];

    // type 检查
    if (schema.type) {
      const typeError = this._checkType(value, schema.type, path);
      if (typeError) {
        errors.push(typeError);
        // 类型错误后不再校验子字段
        return errors;
      }
    }

    // enum 检查
    if (schema.enum !== undefined) {
      if (!schema.enum.includes(value)) {
        errors.push({
          path: path || '(root)',
          message: `值 ${JSON.stringify(value)} 不在 enum 列表 [${schema.enum.map(e => JSON.stringify(e)).join(', ')}] 中`,
        });
      }
    }

    // object 子字段校验
    if (schema.type === 'object' && typeof value === 'object' && value !== null && !Array.isArray(value)) {
      const obj = value as Record<string, unknown>;

      // required 字段
      if (schema.required) {
        for (const key of schema.required) {
          if (!(key in obj)) {
            const fieldPath = path ? `${path}.${key}` : key;
            errors.push({ path: fieldPath, message: `缺少必填字段 "${key}"` });
          }
        }
      }

      // properties 递归校验
      if (schema.properties) {
        for (const [key, subSchema] of Object.entries(schema.properties)) {
          if (key in obj) {
            const fieldPath = path ? `${path}.${key}` : key;
            errors.push(...this._validate(obj[key], subSchema, fieldPath));
          }
        }
      }
    }

    // array items 校验
    if (schema.type === 'array' && Array.isArray(value) && schema.items) {
      for (let i = 0; i < value.length; i++) {
        const itemPath = path ? `${path}[${i}]` : `[${i}]`;
        errors.push(...this._validate(value[i], schema.items, itemPath));
      }
    }

    return errors;
  }

  private _checkType(value: unknown, expectedType: string, path: string): ValidationError | null {
    const actual = Array.isArray(value) ? 'array' : typeof value;
    if (actual === expectedType) return null;
    if (expectedType === 'object' && value !== null && !Array.isArray(value) && typeof value === 'object') return null;

    return {
      path: path || '(root)',
      message: `期望类型 "${expectedType}"，实际为 "${actual}"`,
    };
  }
}
