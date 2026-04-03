/**
 * ConfigValueCoercer - 配置值类型转换器
 *
 * 将环境变量和配置文件中的字符串值安全转换为
 * boolean、number、array、enum 等目标类型。
 */
export class ConfigValueCoercer {
  toBoolean(value: string, defaultValue?: boolean): boolean {
    const lower = value.toLowerCase();
    if (lower === 'true' || lower === '1') return true;
    if (lower === 'false' || lower === '0') return false;
    return defaultValue ?? false;
  }

  toNumber(value: string, defaultValue?: number): number | undefined {
    const n = Number(value);
    if (isNaN(n)) return defaultValue;
    return n;
  }

  toArray(value: string, separator: string = ','): string[] {
    return value
      .split(separator)
      .map(s => s.trim())
      .filter(s => s.length > 0);
  }

  toEnum<T extends string>(value: string, allowed: T[], defaultValue?: T): T | undefined {
    if (allowed.includes(value as T)) return value as T;
    return defaultValue;
  }
}
