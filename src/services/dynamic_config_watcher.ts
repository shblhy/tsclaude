type ConfigValue = string | number | boolean | null | undefined

export class DynamicConfigWatcher {
  private store: Map<string, ConfigValue> = new Map()
  private listeners: Map<string, Set<(val: ConfigValue) => void>> = new Map()

  get(key: string, defaultValue?: ConfigValue): ConfigValue {
    if (!this.store.has(key)) return defaultValue
    return this.store.get(key)
  }

  set(key: string, value: ConfigValue): void {
    const prev = this.store.get(key)
    if (prev === value) return
    this.store.set(key, value)
    const callbacks = this.listeners.get(key)
    if (callbacks) {
      for (const cb of callbacks) {
        cb(value)
      }
    }
  }

  delete(key: string): void {
    this.store.delete(key)
  }

  has(key: string): boolean {
    return this.store.has(key)
  }

  all(): Record<string, ConfigValue> {
    const result: Record<string, ConfigValue> = {}
    for (const [k, v] of this.store.entries()) {
      result[k] = v
    }
    return result
  }

  onChange(key: string, cb: (val: ConfigValue) => void): () => void {
    if (!this.listeners.has(key)) {
      this.listeners.set(key, new Set())
    }
    this.listeners.get(key)!.add(cb)
    return () => {
      this.listeners.get(key)?.delete(cb)
    }
  }
}
