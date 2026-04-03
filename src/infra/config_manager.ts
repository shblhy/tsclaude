export type Config = Record<string, unknown>

export class ConfigManager {
  private config: Config = {}

  set(key: string, value: unknown): void {
    this.setNested(this.config, key.split('.'), value)
  }

  get<T = unknown>(key: string, defaultValue?: T): T | undefined {
    const value = this.getNested(this.config, key.split('.'))
    return value !== undefined ? (value as T) : defaultValue
  }

  has(key: string): boolean {
    return this.getNested(this.config, key.split('.')) !== undefined
  }

  delete(key: string): void {
    this.deleteNested(this.config, key.split('.'))
  }

  getAll(): Config {
    return { ...this.config }
  }

  merge(config: Config): void {
    this.config = { ...this.config, ...config }
  }

  clear(): void {
    this.config = {}
  }

  private setNested(obj: Config, keys: string[], value: unknown): void {
    const key = keys[0]
    if (keys.length === 1) {
      obj[key] = value
    } else {
      if (!obj[key] || typeof obj[key] !== 'object') {
        obj[key] = {}
      }
      this.setNested(obj[key] as Config, keys.slice(1), value)
    }
  }

  private getNested(obj: Config, keys: string[]): unknown {
    const key = keys[0]
    if (keys.length === 1) {
      return obj[key]
    }
    if (!obj[key] || typeof obj[key] !== 'object') {
      return undefined
    }
    return this.getNested(obj[key] as Config, keys.slice(1))
  }

  private deleteNested(obj: Config, keys: string[]): void {
    const key = keys[0]
    if (keys.length === 1) {
      delete obj[key]
    } else if (obj[key] && typeof obj[key] === 'object') {
      this.deleteNested(obj[key] as Config, keys.slice(1))
    }
  }
}
