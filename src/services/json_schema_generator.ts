/**
 * JSON Schema 生成器
 *
 * 从示例 JSON 数据生成 JSON Schema。
 * 功能：
 * - 基础类型推断（string/number/boolean/null）
 * - 对象类型（properties + required）
 * - 数组类型（items 推断）
 * - 嵌套对象递归处理
 * - 空数组/混合数组处理
 */

/** JSON Schema 类型（简化版） */
export interface JsonSchema {
  type?: string;
  properties?: Record<string, JsonSchema>;
  required?: string[];
  items?: JsonSchema;
}

/**
 * JSON Schema 生成器
 */
export class JsonSchemaGenerator {
  /**
   * 从示例数据生成 JSON Schema
   */
  static generate(data: unknown): JsonSchema {
    return this.inferSchema(data);
  }

  /**
   * 推断单个值的 schema
   */
  private static inferSchema(value: unknown): JsonSchema {
    // null
    if (value === null) {
      return { type: 'null' };
    }

    // 数组
    if (Array.isArray(value)) {
      return this.inferArraySchema(value);
    }

    // 对象
    if (typeof value === 'object') {
      return this.inferObjectSchema(value as Record<string, unknown>);
    }

    // 基础类型
    const type = typeof value;
    if (type === 'string' || type === 'number' || type === 'boolean') {
      return { type };
    }

    // 未知类型
    return {};
  }

  /**
   * 推断对象 schema
   */
  private static inferObjectSchema(obj: Record<string, unknown>): JsonSchema {
    const properties: Record<string, JsonSchema> = {};
    const required: string[] = [];

    for (const [key, value] of Object.entries(obj)) {
      properties[key] = this.inferSchema(value);
      required.push(key);
    }

    return {
      type: 'object',
      properties,
      required: required.length > 0 ? required : undefined,
    };
  }

  /**
   * 推断数组 schema
   */
  private static inferArraySchema(arr: unknown[]): JsonSchema {
    // 空数组：无法推断 items 类型
    if (arr.length === 0) {
      return { type: 'array' };
    }

    // 取第一个元素推断 items 类型
    const itemSchema = this.inferSchema(arr[0]);

    return {
      type: 'array',
      items: itemSchema,
    };
  }
}
