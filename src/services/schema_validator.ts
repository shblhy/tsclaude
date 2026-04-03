/**
 * SchemaValidator - 简单 JSON Schema 验证器
 *
 * 支持子集：
 * - type: string | number | boolean | null | array | object
 * - string: minLength, maxLength
 * - number: minimum, maximum
 * - array: items
 * - object: properties, required
 * - enum
 */

export interface Schema {
  type?: "string" | "number" | "boolean" | "null" | "array" | "object";
  /** 字符串最小长度 */
  minLength?: number;
  /** 字符串最大长度 */
  maxLength?: number;
  /** 数值最小值（含） */
  minimum?: number;
  /** 数值最大值（含） */
  maximum?: number;
  /** 数组元素 schema */
  items?: Schema;
  /** 对象属性 schema */
  properties?: Record<string, Schema>;
  /** 必须存在的属性 */
  required?: string[];
  /** 枚举允许值 */
  enum?: unknown[];
}

export interface ValidationResult {
  valid: boolean;
  errors: string[];
}

export class SchemaValidator {
  /**
   * 验证 value 是否符合 schema。
   * 返回 { valid, errors } 对象。
   */
  validate(value: unknown, schema: Schema, path = ""): ValidationResult {
    const errors: string[] = [];
    this.check(value, schema, path || "root", errors);
    return { valid: errors.length === 0, errors };
  }

  private check(
    value: unknown,
    schema: Schema,
    path: string,
    errors: string[]
  ): void {
    // enum 检查优先
    if (schema.enum !== undefined) {
      const match = schema.enum.some(
        (e) => JSON.stringify(e) === JSON.stringify(value)
      );
      if (!match) {
        errors.push(
          `${path}: value ${JSON.stringify(value)} is not in enum [${schema.enum.map((e) => JSON.stringify(e)).join(", ")}]`
        );
      }
      return;
    }

    if (schema.type === undefined) return;

    // 类型检查
    if (!this.typeCheck(value, schema.type)) {
      errors.push(
        `${path}: expected type "${schema.type}", got "${this.typeOf(value)}"`
      );
      return; // 类型不对，后续约束无意义
    }

    // 类型特定约束
    switch (schema.type) {
      case "string": {
        const s = value as string;
        if (schema.minLength !== undefined && s.length < schema.minLength) {
          errors.push(
            `${path}: string length ${s.length} < minLength ${schema.minLength}`
          );
        }
        if (schema.maxLength !== undefined && s.length > schema.maxLength) {
          errors.push(
            `${path}: string length ${s.length} > maxLength ${schema.maxLength}`
          );
        }
        break;
      }

      case "number": {
        const n = value as number;
        if (schema.minimum !== undefined && n < schema.minimum) {
          errors.push(`${path}: ${n} < minimum ${schema.minimum}`);
        }
        if (schema.maximum !== undefined && n > schema.maximum) {
          errors.push(`${path}: ${n} > maximum ${schema.maximum}`);
        }
        break;
      }

      case "array": {
        const arr = value as unknown[];
        if (schema.items) {
          arr.forEach((item, i) => {
            this.check(item, schema.items!, `${path}[${i}]`, errors);
          });
        }
        break;
      }

      case "object": {
        const obj = value as Record<string, unknown>;
        // required 检查
        if (schema.required) {
          for (const key of schema.required) {
            if (!(key in obj)) {
              errors.push(`${path}: required property "${key}" is missing`);
            }
          }
        }
        // 属性 schema 检查
        if (schema.properties) {
          for (const [key, propSchema] of Object.entries(schema.properties)) {
            if (key in obj) {
              this.check(obj[key], propSchema, `${path}.${key}`, errors);
            }
          }
        }
        break;
      }
    }
  }

  private typeCheck(value: unknown, type: string): boolean {
    switch (type) {
      case "string":   return typeof value === "string";
      case "number":   return typeof value === "number";
      case "boolean":  return typeof value === "boolean";
      case "null":     return value === null;
      case "array":    return Array.isArray(value);
      case "object":   return (
        typeof value === "object" &&
        value !== null &&
        !Array.isArray(value)
      );
      default:         return false;
    }
  }

  private typeOf(value: unknown): string {
    if (value === null) return "null";
    if (Array.isArray(value)) return "array";
    return typeof value;
  }
}
