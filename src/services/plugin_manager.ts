/**
 * 第3层：业务逻辑层 - 插件管理器
 *
 * 核心职责：
 * - 插件注册
 * - 依赖解析
 * - 生命周期管理
 */

export interface Plugin {
  name: string;
  version: string;
  dependencies?: string[];
  load: () => Promise<void>;
  unload?: () => Promise<void>;
}

export class PluginManager {
  private plugins = new Map<string, Plugin>();
  private loaded = new Set<string>();

  register(plugin: Plugin): void {
    this.plugins.set(plugin.name, plugin);
  }

  get(name: string): Plugin | undefined {
    return this.plugins.get(name);
  }

  async loadAll(): Promise<void> {
    const sorted = this.topologicalSort();

    for (const name of sorted) {
      await this.load(name);
    }
  }

  async load(name: string): Promise<void> {
    if (this.loaded.has(name)) return;

    const plugin = this.plugins.get(name);
    if (!plugin) {
      throw new Error(`Plugin '${name}' not found`);
    }

    // Load dependencies first
    if (plugin.dependencies) {
      for (const dep of plugin.dependencies) {
        if (!this.plugins.has(dep)) {
          throw new Error(`Missing dependency '${dep}' for plugin '${name}'`);
        }
        await this.load(dep);
      }
    }

    await plugin.load();
    this.loaded.add(name);
  }

  async unload(name: string): Promise<void> {
    const plugin = this.plugins.get(name);
    if (!plugin || !this.loaded.has(name)) return;

    if (plugin.unload) {
      await plugin.unload();
    }

    this.loaded.delete(name);
  }

  private topologicalSort(): string[] {
    const sorted: string[] = [];
    const visited = new Set<string>();

    const visit = (name: string) => {
      if (visited.has(name)) return;
      visited.add(name);

      const plugin = this.plugins.get(name);
      if (plugin?.dependencies) {
        for (const dep of plugin.dependencies) {
          visit(dep);
        }
      }

      sorted.push(name);
    };

    for (const name of this.plugins.keys()) {
      visit(name);
    }

    return sorted;
  }
}
