/**
 * 工具输入 JSON Schema 验证器
 *
 * 在工具执行前验证输入参数满足 JSON Schema 约束。
 * 零依赖实现，支持：
 * - type 验证（string/number/boolean/object/array）
 * - required 字段检测
 * - minLength/maxLength（string）
 * - minimum/maximum（number）
 * - enum 枚举值
 * - additionalProperties: false（禁止额外字段）
 * - 嵌套 object 验证
 */

/** Schema 验证结果 */
export interface SchemaValidationResult {
  /** 是否通过验证 */
  valid: boolean;
  /** 错误信息列表 */
  errors: string[];
}

/** JSON Schema 类型定义（简化版） */
interface JsonSchema {
  type?: string;
  required?: string[];
  properties?: Record<string, JsonSchema>;
  additionalProperties?: boolean;
  minLength?: number;
  maxLength?: number;
  minimum?: number;
  maximum?: number;
  enum?: unknown[];
  items?: JsonSchema;
}

/**
 * 验证单个值是否满足 schema（递归）
 */
function validateValue(
  value: unknown,
  schema: JsonSchema,
  path: string,
  errors: string[],
): void {
  // type 验证
  if (schema.type) {
    const actualType = Array.isArray(value) ? 'array' : typeof value;
    if (actualType !== schema.type) {
      errors.push(`${path}: 期望类型 ${schema.type}，实际为 ${actualType}`);
      return; // 类型错误无需继续深入
    }
  }

  // string 约束
  if (typeof value === 'string') {
    if (schema.minLength !== undefined && value.length < schema.minLength) {
      errors.push(`${path}: 长度不足（${value.length} < ${schema.minLength}）`);
    }
    if (schema.maxLength !== undefined && value.length > schema.maxLength) {
      errors.push(`${path}: 长度超限（${value.length} > ${schema.maxLength}）`);
    }
  }

  // number 约束
  if (typeof value === 'number') {
    if (schema.minimum !== undefined && value < schema.minimum) {
      errors.push(`${path}: 值 ${value} 小于最小值 ${schema.minimum}`);
    }
    if (schema.maximum !== undefined && value > schema.maximum) {
      errors.push(`${path}: 值 ${value} 大于最大值 ${schema.maximum}`);
    }
  }

  // enum 验证
  if (schema.enum !== undefined) {
    if (!schema.enum.includes(value)) {
      errors.push(`${path}: 值 "${value}" 不在允许的枚举值中 [${schema.enum.join(', ')}]`);
    }
  }

  // object 验证
  if (schema.type === 'object' && typeof value === 'object' && value !== null && !Array.isArray(value)) {
    const obj = value as Record<string, unknown>;

    // required 字段
    if (schema.required) {
      for (const key of schema.required) {
        if (!(key in obj)) {
          errors.push(`${path}: 缺少必填字段 "${key}"`);
        }
      }
    }

    // properties 验证（递归）
    if (schema.properties) {
      for (const [key, propSchema] of Object.entries(schema.properties)) {
        if (key in obj) {
          validateValue(obj[key], propSchema, `${path}.${key}`, errors);
        }
      }
    }

    // additionalProperties: false
    if (schema.additionalProperties === false && schema.properties) {
      const allowedKeys = new Set(Object.keys(schema.properties));
      for (const key of Object.keys(obj)) {
        if (!allowedKeys.has(key)) {
          errors.push(`${path}: 不允许额外字段 "${key}"`);
        }
      }
    }
  }
}

/**
 * 验证工具输入参数是否满足 JSON Schema
 *
 * @param input 工具输入参数（Record<string, unknown>）
 * @param schema 工具的 inputSchema（JSON Schema 格式）
 * @returns 验证结果
 */
export function validateToolInput(
  input: Record<string, unknown>,
  schema: JsonSchema,
): SchemaValidationResult {
  const errors: string[] = [];

  // 顶层必须是 object
  if (schema.type && schema.type !== 'object') {
    errors.push(`根 schema 应为 object 类型`);
    return { valid: false, errors };
  }

  validateValue(input, schema, 'input', errors);

  return {
    valid: errors.length === 0,
    errors,
  };
}

/**
 * 工具输入验证器类（可复用，绑定工具名和 schema）
 */
export class ToolInputValidator {
  constructor(
    private readonly toolName: string,
    private readonly schema: JsonSchema,
  ) {}

  /**
   * 验证输入参数
   */
  validate(input: Record<string, unknown>): SchemaValidationResult {
    return validateToolInput(input, this.schema);
  }

  /**
   * 工具名称
   */
  get name(): string {
    return this.toolName;
  }
}
