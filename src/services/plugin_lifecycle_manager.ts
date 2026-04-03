/**
 * PluginLifecycleManager - 插件生命周期管理器
 *
 * 管理插件从注册 → 初始化 → 激活 → 禁用 → 卸载的完整生命周期。
 *
 * 状态机：
 *   Registered → (initialize) → Active
 *   Active     → (disable)    → Disabled
 *   Disabled   → (enable)     → Active
 *   Active/Disabled → (unregister) → (removed)
 */

export enum PluginStatus {
  Registered = 'registered',
  Active = 'active',
  Disabled = 'disabled',
}

export interface Plugin {
  id: string;
  name: string;
  version: string;
  initialize: () => Promise<void>;
  dispose: () => Promise<void>;
}

interface PluginEntry {
  id: string;
  plugin: Plugin;
  status: PluginStatus;
}

export class PluginLifecycleManager {
  private plugins: Map<string, PluginEntry> = new Map();

  /** 注册插件（状态: Registered） */
  register(plugin: Plugin): void {
    if (this.plugins.has(plugin.id)) {
      throw new Error(`Plugin '${plugin.id}' is already registered`);
    }
    this.plugins.set(plugin.id, {
      id: plugin.id,
      plugin,
      status: PluginStatus.Registered,
    });
  }

  /** 初始化插件（调用 initialize hook，状态: Active） */
  async initialize(id: string): Promise<void> {
    const entry = this.getEntry(id);
    await entry.plugin.initialize();
    entry.status = PluginStatus.Active;
  }

  /** 禁用激活的插件（状态: Disabled） */
  disable(id: string): void {
    const entry = this.getEntry(id);
    if (entry.status === PluginStatus.Active) {
      entry.status = PluginStatus.Disabled;
    }
  }

  /** 重新启用禁用的插件（状态: Active） */
  enable(id: string): void {
    const entry = this.getEntry(id);
    if (entry.status === PluginStatus.Disabled) {
      entry.status = PluginStatus.Active;
    }
  }

  /** 卸载插件（调用 dispose hook，从注册表中移除） */
  async unregister(id: string): Promise<void> {
    const entry = this.getEntry(id);
    await entry.plugin.dispose();
    this.plugins.delete(id);
  }

  /** 查询插件当前状态，未注册返回 undefined */
  getStatus(id: string): PluginStatus | undefined {
    return this.plugins.get(id)?.status;
  }

  /** 插件是否处于 Active 状态 */
  isEnabled(id: string): boolean {
    return this.plugins.get(id)?.status === PluginStatus.Active;
  }

  /** 列出所有插件摘要 */
  listPlugins(): Array<{ id: string; name: string; status: PluginStatus }> {
    return Array.from(this.plugins.values()).map((e) => ({
      id: e.id,
      name: e.plugin.name,
      status: e.status,
    }));
  }

  private getEntry(id: string): PluginEntry {
    const entry = this.plugins.get(id);
    if (!entry) throw new Error(`Plugin '${id}' not found`);
    return entry;
  }
}
