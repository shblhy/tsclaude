/**
 * ConfigMerger - 多层配置合并器
 *
 * 支持：
 * - 深度合并多个配置对象
 * - 优先级叠加（后面的覆盖前面的）
 * - 数组合并策略（替换/追加）
 * - 路径读取/设置
 */

export type ConfigValue =
  | string
  | number
  | boolean
  | null
  | ConfigValue[]
  | { [key: string]: ConfigValue };

export type Config = Record<string, ConfigValue>;

export interface MergeOptions {
  /** 数组策略：replace（替换）或 append（追加），默认 replace */
  arrayStrategy?: "replace" | "append";
}

export class ConfigMerger {
  /** 深度合并多个配置，后面的优先级更高 */
  static merge(configs: Config[], options: MergeOptions = {}): Config {
    const strategy = options.arrayStrategy ?? "replace";
    return configs.reduce(
      (acc, cfg) => ConfigMerger.deepMerge(acc, cfg, strategy),
      {} as Config
    );
  }

  /** 根据点号路径读取值 */
  static get(config: Config, path: string): ConfigValue | undefined {
    const keys = path.split(".");
    let current: ConfigValue = config;
    for (const key of keys) {
      if (typeof current !== "object" || current === null || Array.isArray(current)) {
        return undefined;
      }
      current = (current as Record<string, ConfigValue>)[key];
      if (current === undefined) return undefined;
    }
    return current;
  }

  /** 根据点号路径设置值（不可变，返回新对象） */
  static set(config: Config, path: string, value: ConfigValue): Config {
    const keys = path.split(".");
    const result = { ...config };
    let current: Record<string, ConfigValue> = result;
    for (let i = 0; i < keys.length - 1; i++) {
      const key = keys[i];
      const next = current[key];
      current[key] =
        typeof next === "object" && next !== null && !Array.isArray(next)
          ? { ...(next as Record<string, ConfigValue>) }
          : {};
      current = current[key] as Record<string, ConfigValue>;
    }
    current[keys[keys.length - 1]] = value;
    return result;
  }

  private static deepMerge(
    base: Config,
    override: Config,
    arrayStrategy: "replace" | "append"
  ): Config {
    const result = { ...base };
    for (const [key, value] of Object.entries(override)) {
      if (
        arrayStrategy === "append" &&
        Array.isArray(result[key]) &&
        Array.isArray(value)
      ) {
        result[key] = [...(result[key] as ConfigValue[]), ...(value as ConfigValue[])];
      } else if (
        typeof value === "object" &&
        value !== null &&
        !Array.isArray(value) &&
        typeof result[key] === "object" &&
        result[key] !== null &&
        !Array.isArray(result[key])
      ) {
        result[key] = ConfigMerger.deepMerge(
          result[key] as Config,
          value as Config,
          arrayStrategy
        );
      } else {
        result[key] = value;
      }
    }
    return result;
  }
}
