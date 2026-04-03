/**
 * FileContentCache - 文件内容缓存
 *
 * 以文件路径为键缓存文件内容，避免重复读取磁盘。
 * 支持前缀批量失效（目录级失效）、单文件失效、全清空。
 */
export class FileContentCache {
  private cache: Map<string, string> = new Map();

  set(path: string, content: string): void {
    this.cache.set(path, content);
  }

  get(path: string): string | undefined {
    return this.cache.get(path);
  }

  has(path: string): boolean {
    return this.cache.has(path);
  }

  delete(path: string): void {
    this.cache.delete(path);
  }

  invalidateByPrefix(prefix: string): void {
    for (const key of this.cache.keys()) {
      if (key.startsWith(prefix)) {
        this.cache.delete(key);
      }
    }
  }

  size(): number {
    return this.cache.size;
  }

  clear(): void {
    this.cache.clear();
  }
}
