/**
 * ConfigValidator - 配置验证器
 * 验证配置对象的格式和值范围
 */

export interface ValidationResult {
  valid: boolean;
  errors: string[];
}

export class ConfigValidator {
  static validate(config: Record<string, unknown>): ValidationResult {
    const errors: string[] = [];

    if ('model' in config) {
      if (typeof config.model !== 'string' || config.model.trim() === '') {
        errors.push('model must be a non-empty string');
      }
    }

    if ('maxTurns' in config) {
      if (typeof config.maxTurns !== 'number' || config.maxTurns < 1) {
        errors.push('maxTurns must be a positive number');
      }
    }

    if ('permissionMode' in config) {
      const valid = ['default', 'plan', 'bypassPermissions'];
      if (!valid.includes(config.permissionMode as string)) {
        errors.push(`permissionMode must be one of: ${valid.join(', ')}`);
      }
    }

    if ('temperature' in config) {
      const t = config.temperature as number;
      if (typeof t !== 'number' || t < 0 || t > 1) {
        errors.push('temperature must be between 0 and 1');
      }
    }

    if ('topP' in config) {
      const p = config.topP as number;
      if (typeof p !== 'number' || p < 0 || p > 1) {
        errors.push('topP must be between 0 and 1');
      }
    }

    return { valid: errors.length === 0, errors };
  }
}
