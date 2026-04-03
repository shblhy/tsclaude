/**
 * PluginRegistry - 插件注册表
 * 管理已发现的插件元数据（与 PluginManager 不同，只管理元数据不执行加载）
 */
import type { PluginMetadata } from './plugin_loader.js';

export class PluginRegistry {
  private plugins = new Map<string, PluginMetadata>();

  get size(): number {
    return this.plugins.size;
  }

  register(plugin: PluginMetadata): void {
    if (this.plugins.has(plugin.name)) {
      throw new Error(`Plugin '${plugin.name}' is already registered`);
    }
    this.plugins.set(plugin.name, plugin);
  }

  unregister(name: string): void {
    this.plugins.delete(name);
  }

  has(name: string): boolean {
    return this.plugins.has(name);
  }

  get(name: string): PluginMetadata | undefined {
    return this.plugins.get(name);
  }

  list(): PluginMetadata[] {
    return Array.from(this.plugins.values());
  }

  listByType(type: PluginMetadata['type']): PluginMetadata[] {
    return this.list().filter(p => p.type === type);
  }
}
