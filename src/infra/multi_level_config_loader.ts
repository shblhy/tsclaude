/**
 * 第5层：基础设施层 - 六层配置优先级加载器
 *
 * 对应 Claude Code 的六层配置优先级（从高到低）：
 * 1. policySettings（企业 MDM，最高优先级）
 * 2. flagSettings（命令行参数）
 * 3. userSettings（用户全局配置）
 * 4. projectSettings（项目共享配置）
 * 5. localSettings（项目本地配置）
 * 6. command（运行时覆盖，最低优先级）
 */

/** 六层配置层枚举，数值越大优先级越高 */
export enum ConfigLayer {
  Command = 'command',       // 优先级 1（最低）
  Local = 'local',           // 优先级 2
  Project = 'project',       // 优先级 3
  User = 'user',             // 优先级 4
  Flag = 'flag',             // 优先级 5
  Policy = 'policy',         // 优先级 6（最高）
}

/** 层的优先级数值，越大越高 */
const LAYER_PRIORITY: Record<ConfigLayer, number> = {
  [ConfigLayer.Command]: 1,
  [ConfigLayer.Local]: 2,
  [ConfigLayer.Project]: 3,
  [ConfigLayer.User]: 4,
  [ConfigLayer.Flag]: 5,
  [ConfigLayer.Policy]: 6,
};

type LayerData = Record<string, unknown>;

export class MultiLevelConfigLoader {
  private readonly _layers: Map<ConfigLayer, LayerData> = new Map();

  /** 设置某层的配置数据 */
  setLayer(layer: ConfigLayer, data: LayerData): void {
    this._layers.set(layer, { ...data });
  }

  /** 清除指定层 */
  clearLayer(layer: ConfigLayer): void {
    this._layers.delete(layer);
  }

  /**
   * 获取某个 key 的最终值（按优先级从高到低查找）
   */
  get<T = unknown>(key: string): T | undefined {
    for (const layer of this._layersInPriorityOrder()) {
      const data = this._layers.get(layer);
      if (data && Object.prototype.hasOwnProperty.call(data, key)) {
        return data[key] as T;
      }
    }
    return undefined;
  }

  /**
   * 获取指定层某个 key 的原始值（不考虑优先级）
   */
  getLayerValue<T = unknown>(layer: ConfigLayer, key: string): T | undefined {
    const data = this._layers.get(layer);
    return data ? (data[key] as T) : undefined;
  }

  /**
   * 返回某个 key 的来源层名称（哪层提供了该 key）
   */
  getSource(key: string): ConfigLayer | null {
    for (const layer of this._layersInPriorityOrder()) {
      const data = this._layers.get(layer);
      if (data && Object.prototype.hasOwnProperty.call(data, key)) {
        return layer;
      }
    }
    return null;
  }

  /**
   * 判断某个 key 是否被 Policy 层锁定（Policy 层有此 key 时视为锁定）
   */
  isLocked(key: string): boolean {
    const policyData = this._layers.get(ConfigLayer.Policy);
    return !!(policyData && Object.prototype.hasOwnProperty.call(policyData, key));
  }

  /**
   * 返回完整合并后的配置（低优先级 key 在高优先级未设置时可见）
   */
  getEffective(): LayerData {
    const result: LayerData = {};
    // 从低优先级到高优先级合并，高优先级覆盖低优先级
    for (const layer of this._layersInAscendingOrder()) {
      const data = this._layers.get(layer);
      if (data) {
        Object.assign(result, data);
      }
    }
    return result;
  }

  /** 按优先级从高到低排列的层列表 */
  private _layersInPriorityOrder(): ConfigLayer[] {
    return Object.values(ConfigLayer)
      .sort((a, b) => LAYER_PRIORITY[b] - LAYER_PRIORITY[a]);
  }

  /** 按优先级从低到高排列的层列表（用于合并） */
  private _layersInAscendingOrder(): ConfigLayer[] {
    return Object.values(ConfigLayer)
      .sort((a, b) => LAYER_PRIORITY[a] - LAYER_PRIORITY[b]);
  }
}
