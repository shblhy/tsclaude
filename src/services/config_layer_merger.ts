/**
 * ConfigLayerMerger - 六层配置合并器
 *
 * 对应 Claude Code 的六层配置优先级合并系统：
 *
 *   policySettings（最高）
 *   → flagSettings（命令行参数）
 *   → userSettings（用户全局配置）
 *   → projectSettings（项目共享配置）
 *   → localSettings（项目本地配置）
 *   → command（运行时覆盖，最低）
 *
 * 合并规则：
 * - 标量字段：高优先级层覆盖低优先级层（null/undefined 跳过）
 * - 数组字段（allow/deny）：跨所有层累积，去重
 */

/** 配置层枚举（数值越小优先级越高） */
export enum ConfigLayer {
  Policy = 0,    // 企业 MDM 策略（不可覆盖）
  Flag = 1,      // 命令行参数
  User = 2,      // 用户全局配置
  Project = 3,   // 项目共享配置
  Local = 4,     // 项目本地配置
  Command = 5,   // 运行时覆盖
}

/** 单层配置值 */
export type LayerConfigValue = Record<string, unknown>;

/** 分层配置映射 */
export type LayeredConfig = Partial<Record<ConfigLayer, LayerConfigValue>>;

/** 合并追踪：每个 key 来自哪一层 */
export type MergeTrace = Record<string, ConfigLayer>;

/** 需要累积（而非覆盖）的数组字段 */
const ACCUMULATE_ARRAYS = new Set(['allow', 'deny', 'systemPrompts', 'blockedDomains']);

/** 按优先级排序的层（从高到低） */
const LAYER_PRIORITY: ConfigLayer[] = [
  ConfigLayer.Policy,
  ConfigLayer.Flag,
  ConfigLayer.User,
  ConfigLayer.Project,
  ConfigLayer.Local,
  ConfigLayer.Command,
];

/**
 * ConfigLayerMerger
 *
 * 将多层配置按优先级合并为单个有效配置对象。
 */
export class ConfigLayerMerger {
  /**
   * 合并所有配置层，返回最终有效配置
   * @param layeredConfig 分层配置映射
   */
  merge(layeredConfig: LayeredConfig): LayerConfigValue {
    const result: LayerConfigValue = {};
    const accumulators: Record<string, unknown[]> = {};

    // 按优先级从高到低遍历各层
    for (const layer of LAYER_PRIORITY) {
      const layerConfig = layeredConfig[layer];
      if (!layerConfig) continue;

      for (const [key, value] of Object.entries(layerConfig)) {
        // 跳过 null/undefined（不覆盖低优先级的有效值）
        if (value === null || value === undefined) continue;

        if (ACCUMULATE_ARRAYS.has(key) && Array.isArray(value)) {
          // 数组字段：累积模式
          if (!accumulators[key]) {
            accumulators[key] = [];
          }
          accumulators[key].push(...value);
        } else {
          // 标量字段：高优先级先到先得（只设置一次）
          if (!(key in result)) {
            result[key] = value;
          }
        }
      }
    }

    // 将累积的数组字段去重后加入结果
    for (const [key, values] of Object.entries(accumulators)) {
      result[key] = [...new Set(values)];
    }

    return result;
  }

  /**
   * 从指定层获取某个 key 的值
   */
  getLayerValue(
    layeredConfig: LayeredConfig,
    layer: ConfigLayer,
    key: string
  ): unknown {
    return layeredConfig[layer]?.[key];
  }

  /**
   * 获取合并追踪信息：每个 key 由哪一层提供
   */
  getMergeTrace(layeredConfig: LayeredConfig): MergeTrace {
    const trace: MergeTrace = {};

    for (const layer of LAYER_PRIORITY) {
      const layerConfig = layeredConfig[layer];
      if (!layerConfig) continue;

      for (const [key, value] of Object.entries(layerConfig)) {
        if (value === null || value === undefined) continue;
        if (!(key in trace)) {
          trace[key] = layer;
        }
      }
    }

    return trace;
  }
}
