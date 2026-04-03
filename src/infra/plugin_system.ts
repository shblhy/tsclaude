export type PluginContext = {
  pluginName: string
  config?: Record<string, unknown>
}

export type Plugin = {
  name: string
  version: string
  load: (context: PluginContext) => Promise<void>
  unload?: () => Promise<void>
}

export class PluginSystem {
  private plugins = new Map<string, Plugin>()
  private loaded = new Set<string>()

  register(plugin: Plugin): void {
    if (this.plugins.has(plugin.name)) {
      throw new Error(`Plugin ${plugin.name} already registered`)
    }
    this.plugins.set(plugin.name, plugin)
  }

  async load(name: string, config?: Record<string, unknown>): Promise<void> {
    const plugin = this.plugins.get(name)
    if (!plugin) {
      throw new Error(`Plugin ${name} not found`)
    }

    if (this.loaded.has(name)) {
      return
    }

    await plugin.load({ pluginName: name, config })
    this.loaded.add(name)
  }

  async unload(name: string): Promise<void> {
    const plugin = this.plugins.get(name)
    if (!plugin || !this.loaded.has(name)) {
      return
    }

    if (plugin.unload) {
      await plugin.unload()
    }

    this.loaded.delete(name)
  }

  isLoaded(name: string): boolean {
    return this.loaded.has(name)
  }

  list(): Plugin[] {
    return Array.from(this.plugins.values())
  }
}
