type CacheEntry = { result: string; expiry: number };

export class ToolResultCache {
  private cache = new Map<string, CacheEntry>();

  constructor(private readonly ttl = 60000) {}

  private makeKey(tool: string, args: Record<string, unknown>): string {
    return `${tool}:${JSON.stringify(args)}`;
  }

  set(tool: string, args: Record<string, unknown>, result: string): void {
    const key = this.makeKey(tool, args);
    this.cache.set(key, { result, expiry: Date.now() + this.ttl });
  }

  get(tool: string, args: Record<string, unknown>): string | undefined {
    const key = this.makeKey(tool, args);
    const entry = this.cache.get(key);
    if (!entry) return undefined;
    if (Date.now() > entry.expiry) {
      this.cache.delete(key);
      return undefined;
    }
    return entry.result;
  }

  clear(): void {
    this.cache.clear();
  }
}
