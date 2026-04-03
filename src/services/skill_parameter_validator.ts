/**
 * SkillParameterValidator - 技能调用参数验证器
 *
 * 在执行技能前验证调用参数是否满足技能 schema 要求：
 * - required 字段检查
 * - 基本类型检查（string/number/boolean）
 * - 轻量类型强制转换（字符串 → 数值/布尔）
 *
 * 对应 Claude Code 技能系统中触发技能时的参数校验逻辑。
 */

export interface SkillParamSchema {
  required?: string[];
  types?: Record<string, 'string' | 'number' | 'boolean'>;
}

export interface ValidationResult {
  valid: boolean;
  errors: string[];
}

export class SkillParameterValidator {
  /** 验证参数是否满足 schema */
  validate(params: Record<string, unknown>, schema: SkillParamSchema): ValidationResult {
    const errors: string[] = [];

    // required 检查
    for (const key of schema.required ?? []) {
      if (!(key in params) || params[key] === undefined || params[key] === null) {
        errors.push(`missing required parameter: ${key}`);
      }
    }

    // 类型检查
    for (const [key, expectedType] of Object.entries(schema.types ?? {})) {
      if (key in params && params[key] !== undefined) {
        const actualType = typeof params[key];
        if (actualType !== expectedType) {
          errors.push(`parameter '${key}' must be ${expectedType}, got ${actualType}`);
        }
      }
    }

    return { valid: errors.length === 0, errors };
  }

  /** 强制转换参数类型（字符串 → 目标类型） */
  coerce(params: Record<string, unknown>, schema: SkillParamSchema): Record<string, unknown> {
    const result = { ...params };
    for (const [key, targetType] of Object.entries(schema.types ?? {})) {
      if (key in result && typeof result[key] === 'string') {
        const raw = result[key] as string;
        if (targetType === 'number') {
          const n = Number(raw);
          if (!isNaN(n)) result[key] = n;
        } else if (targetType === 'boolean') {
          if (raw === 'true') result[key] = true;
          else if (raw === 'false') result[key] = false;
        }
      }
    }
    return result;
  }

  /** 检查所有 required 字段是否都存在 */
  hasRequired(params: Record<string, unknown>, required: string[]): boolean {
    return required.every(k => k in params && params[k] !== undefined && params[k] !== null);
  }

  /** 返回缺失的 required 字段列表 */
  listMissing(params: Record<string, unknown>, required: string[]): string[] {
    return required.filter(k => !(k in params) || params[k] === undefined || params[k] === null);
  }
}
