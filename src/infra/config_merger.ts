/**
 * ConfigMerger - 配置合并器
 * 处理多层配置的优先级合并（后者覆盖前者，嵌套对象深度合并）
 */
export class ConfigMerger {
  static merge<T extends Record<string, unknown>>(
    base: Record<string, unknown>,
    override: Record<string, unknown>,
  ): T {
    const result: Record<string, unknown> = { ...base };
    for (const [key, value] of Object.entries(override)) {
      if (value !== undefined && value !== null &&
          typeof value === 'object' && !Array.isArray(value) &&
          typeof result[key] === 'object' && result[key] !== null &&
          !Array.isArray(result[key])) {
        result[key] = ConfigMerger.merge(
          result[key] as Record<string, unknown>,
          value as Record<string, unknown>,
        );
      } else if (value !== undefined) {
        result[key] = value;
      }
    }
    return result as T;
  }

  static mergeAll<T extends Record<string, unknown>>(
    configs: Record<string, unknown>[],
  ): T {
    return configs.reduce(
      (acc, config) => ConfigMerger.merge(acc, config),
      {} as Record<string, unknown>,
    ) as T;
  }
}
