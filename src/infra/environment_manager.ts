/**
 * EnvironmentManager - 环境变量管理器
 * 提供类型安全的环境变量访问和验证
 */
export class EnvironmentManager {
  get(key: string, defaultValue?: string): string | undefined {
    return process.env[key] ?? defaultValue;
  }

  has(key: string): boolean {
    return key in process.env && process.env[key] !== undefined;
  }

  require(key: string): string {
    const value = process.env[key];
    if (!value) {
      throw new Error(`Required environment variable '${key}' is not set`);
    }
    return value;
  }

  getBool(key: string, defaultValue = false): boolean {
    const value = process.env[key];
    if (value === undefined) return defaultValue;
    return ['1', 'true', 'yes', 'on'].includes(value.toLowerCase());
  }

  getInt(key: string, defaultValue?: number): number | undefined {
    const value = process.env[key];
    if (value === undefined) return defaultValue;
    const n = parseInt(value, 10);
    return isNaN(n) ? defaultValue : n;
  }
}
