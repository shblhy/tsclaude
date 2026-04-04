/**
 * ConfigMerger - 配置深度合并器
 *
 * 支持多层嵌套对象的深度合并，数组采用替换策略。
 */

type Config = Record<string, unknown>;

export class ConfigMerger {
  /** 合并两个配置对象（后者优先） */
  merge(base: Config, override: Config): Config {
    const result: Config = { ...base };
    for (const [key, value] of Object.entries(override)) {
      if (
        value !== null &&
        typeof value === 'object' &&
        !Array.isArray(value) &&
        key in result &&
        typeof result[key] === 'object' &&
        result[key] !== null &&
        !Array.isArray(result[key])
      ) {
        result[key] = this.merge(result[key] as Config, value as Config);
      } else {
        result[key] = value;
      }
    }
    return result;
  }

  /** 按顺序合并多个配置，后者覆盖前者 */
  mergeAll(...configs: Config[]): Config {
    return configs.reduce((acc, cfg) => this.merge(acc, cfg), {} as Config);
  }
}
