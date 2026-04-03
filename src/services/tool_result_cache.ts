import crypto from 'node:crypto';

export interface CacheOptions {
  ttl?: number;
  maxSize?: number;
}

interface CacheEntry {
  value: any;
  timestamp: number;
  toolName: string;
}

export class ToolResultCache {
  private cache = new Map<string, CacheEntry>();
  private ttl: number;
  private maxSize: number;

  constructor(options: CacheOptions = {}) {
    this.ttl = options.ttl ?? 300000;
    this.maxSize = options.maxSize ?? 1000;
  }

  set(toolName: string, input: any, result: any): void {
    if (this.cache.size >= this.maxSize) {
      const firstKey = this.cache.keys().next().value;
      this.cache.delete(firstKey);
    }

    const key = this.generateKey(toolName, input);
    this.cache.set(key, {
      value: result,
      timestamp: Date.now(),
      toolName,
    });
  }

  get(toolName: string, input: any): any | undefined {
    const key = this.generateKey(toolName, input);
    const entry = this.cache.get(key);

    if (!entry) return undefined;

    if (Date.now() - entry.timestamp > this.ttl) {
      this.cache.delete(key);
      return undefined;
    }

    return entry.value;
  }

  invalidate(toolName: string): void {
    for (const [key, entry] of this.cache.entries()) {
      if (entry.toolName === toolName) {
        this.cache.delete(key);
      }
    }
  }

  clear(): void {
    this.cache.clear();
  }

  private generateKey(toolName: string, input: any): string {
    const str = JSON.stringify({ toolName, input });
    return crypto.createHash('sha256').update(str).digest('hex');
  }
}
