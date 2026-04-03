/**
 * 第3层：服务层 - 配置有效视图
 *
 * 对应 Claude Code 的六层配置优先级合并系统
 * POLICY > FLAG > USER > PROJECT > LOCAL > COMMAND
 * 提供 "effective config" 视图，支持查询每个配置项的来源层
 */

export enum ConfigLayer {
  COMMAND = "command",
  LOCAL = "local",
  PROJECT = "project",
  USER = "user",
  FLAG = "flag",
  POLICY = "policy",
}

// Priority: higher index = higher priority (wins)
const LAYER_PRIORITY: ConfigLayer[] = [
  ConfigLayer.COMMAND,
  ConfigLayer.LOCAL,
  ConfigLayer.PROJECT,
  ConfigLayer.USER,
  ConfigLayer.FLAG,
  ConfigLayer.POLICY,
];

export interface AnnotatedValue {
  value: unknown;
  source: ConfigLayer;
}

export class ConfigEffectiveView {
  private layers: Map<ConfigLayer, Record<string, unknown>> = new Map();

  addLayer(layer: ConfigLayer, config: Record<string, unknown>): void {
    this.layers.set(layer, { ...config });
  }

  clear(): void {
    this.layers.clear();
  }

  compute(): Record<string, unknown> {
    const result: Record<string, unknown> = {};
    // Apply in priority order (low to high), so higher priority overwrites
    for (const layer of LAYER_PRIORITY) {
      const config = this.layers.get(layer);
      if (config) {
        Object.assign(result, config);
      }
    }
    return result;
  }

  get(key: string): unknown {
    // Search from highest priority down
    for (let i = LAYER_PRIORITY.length - 1; i >= 0; i--) {
      const layer = LAYER_PRIORITY[i];
      const config = this.layers.get(layer);
      if (config && key in config) {
        return config[key];
      }
    }
    return undefined;
  }

  sourceOf(key: string): ConfigLayer | null {
    // Search from highest priority down
    for (let i = LAYER_PRIORITY.length - 1; i >= 0; i--) {
      const layer = LAYER_PRIORITY[i];
      const config = this.layers.get(layer);
      if (config && key in config) {
        return layer;
      }
    }
    return null;
  }

  allKeys(): string[] {
    const keys = new Set<string>();
    for (const config of this.layers.values()) {
      for (const key of Object.keys(config)) {
        keys.add(key);
      }
    }
    return Array.from(keys);
  }

  toAnnotatedMap(): Record<string, AnnotatedValue> {
    const result: Record<string, AnnotatedValue> = {};
    for (const key of this.allKeys()) {
      const source = this.sourceOf(key)!;
      const value = this.get(key);
      result[key] = { value, source };
    }
    return result;
  }
}
