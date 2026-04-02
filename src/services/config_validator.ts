/**
 * 第3层：业务逻辑层 - 配置校验器
 *
 * 校验 Config 对象是否符合预期 schema：
 * - 必填字段检查
 * - 类型校验
 * - 数值范围验证
 * - 枚举值验证（permissionMode）
 * - mcpServers 结构校验
 * - 未知键警告
 */

/** 校验结果 */
export interface ValidationResult {
  valid: boolean;
  errors: string[];
  warnings: string[];
}

const REQUIRED_FIELDS: Record<string, string> = {
  model: 'string',
  cwd: 'string',
  maxTurns: 'number',
  permissionMode: 'string',
  noTools: 'boolean',
  mcpServers: 'object',
  autoCompactThreshold: 'number',
  verbose: 'boolean',
  hooks: 'object',
};

const OPTIONAL_FIELDS: Record<string, string> = {
  baseUrl: 'string',
  temperature: 'number',
  topP: 'number',
};

const VALID_PERMISSION_MODES = ['default', 'plan', 'bypassPermissions'];

const ALL_KNOWN_KEYS = new Set([
  ...Object.keys(REQUIRED_FIELDS),
  ...Object.keys(OPTIONAL_FIELDS),
]);

export class ConfigValidator {
  /** 校验配置对象 */
  static validate(config: unknown): ValidationResult {
    const errors: string[] = [];
    const warnings: string[] = [];

    // null/undefined 检查
    if (config == null || typeof config !== 'object') {
      errors.push('配置必须是非空对象');
      return { valid: false, errors, warnings };
    }

    const obj = config as Record<string, unknown>;

    // 必填字段检查
    for (const [field, expectedType] of Object.entries(REQUIRED_FIELDS)) {
      if (!(field in obj)) {
        errors.push(`缺少必填字段: ${field}`);
        continue;
      }

      const value = obj[field];

      // 类型检查
      if (typeof value !== expectedType) {
        errors.push(`${field} 类型错误: 期望 ${expectedType}，实际 ${typeof value}`);
        continue;
      }
    }

    // 可选字段类型检查
    for (const [field, expectedType] of Object.entries(OPTIONAL_FIELDS)) {
      if (field in obj && obj[field] !== undefined) {
        if (typeof obj[field] !== expectedType) {
          errors.push(`${field} 类型错误: 期望 ${expectedType}，实际 ${typeof obj[field]}`);
        }
      }
    }

    // 字符串非空检查
    if (typeof obj.model === 'string' && obj.model === '') {
      errors.push('model 不能为空字符串');
    }
    if (typeof obj.cwd === 'string' && obj.cwd === '') {
      errors.push('cwd 不能为空字符串');
    }

    // 数值范围检查
    if (typeof obj.maxTurns === 'number') {
      if (obj.maxTurns < 1) {
        errors.push('maxTurns 必须 >= 1');
      }
    }
    if (typeof obj.autoCompactThreshold === 'number') {
      if (obj.autoCompactThreshold < 0) {
        errors.push('autoCompactThreshold 必须 >= 0（0 表示禁用）');
      }
    }
    if (typeof obj.temperature === 'number') {
      if (obj.temperature < 0 || obj.temperature > 1) {
        errors.push('temperature 必须在 0-1 范围内');
      }
    }
    if (typeof obj.topP === 'number') {
      if (obj.topP < 0 || obj.topP > 1) {
        errors.push('topP 必须在 0-1 范围内');
      }
    }

    // permissionMode 枚举检查
    if (typeof obj.permissionMode === 'string') {
      if (!VALID_PERMISSION_MODES.includes(obj.permissionMode)) {
        errors.push(`permissionMode 无效: "${obj.permissionMode}"，可选值: ${VALID_PERMISSION_MODES.join(', ')}`);
      }
    }

    // mcpServers 结构校验
    if (typeof obj.mcpServers === 'object' && obj.mcpServers !== null) {
      for (const [name, server] of Object.entries(obj.mcpServers as Record<string, unknown>)) {
        if (typeof server !== 'object' || server === null) {
          errors.push(`mcpServers.${name} 必须是对象`);
          continue;
        }
        const s = server as Record<string, unknown>;
        if (typeof s.command !== 'string') {
          errors.push(`mcpServers.${name} 缺少 command 字段或类型错误`);
        }
        if ('args' in s && !Array.isArray(s.args)) {
          errors.push(`mcpServers.${name}.args 必须是数组`);
        }
        if ('env' in s && (typeof s.env !== 'object' || s.env === null)) {
          errors.push(`mcpServers.${name}.env 必须是对象`);
        }
      }
    }

    // 未知键警告
    for (const key of Object.keys(obj)) {
      if (!ALL_KNOWN_KEYS.has(key)) {
        warnings.push(`未知配置键: ${key}`);
      }
    }

    return { valid: errors.length === 0, errors, warnings };
  }

  /** 格式化校验结果 */
  static formatErrors(result: ValidationResult): string {
    if (result.valid && result.warnings.length === 0) {
      return '配置有效';
    }

    const parts: string[] = [];

    if (result.errors.length > 0) {
      parts.push('错误:');
      for (const e of result.errors) {
        parts.push(`  - ${e}`);
      }
    }

    if (result.warnings.length > 0) {
      parts.push('警告:');
      for (const w of result.warnings) {
        parts.push(`  - ${w}`);
      }
    }

    if (result.valid) {
      parts.push('配置有效（有警告）');
    }

    return parts.join('\n');
  }
}
