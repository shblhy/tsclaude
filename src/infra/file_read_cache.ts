/**
 * 第1层：基础设施层 - 文件读取 LRU 缓存
 *
 * 基于 LRUCache 的文件读取缓存：
 * - 最多 100 项，TTL 30s
 * - 缓存键：filePath + offset + limit 组合
 * - 支持手动失效（文件路径级）
 * - 提供统计接口
 */
import * as fs from 'node:fs';
import { LRUCache } from './lru_cache.js';

export interface FileReadOptions {
  /** 起始行（从0计），默认 0 */
  offset?: number;
  /** 最大行数，默认 200 */
  limit?: number;
}

export interface FileReadResult {
  /** 文件内容（带行号格式或原始内容） */
  content: string;
  /** 是否发生错误 */
  isError: boolean;
  /** 从缓存中读取 */
  fromCache: boolean;
  /** 文件的 mtime（毫秒） */
  mtimeMs?: number;
}

/** 缓存条目 */
interface CacheEntry {
  content: string;
  isError: boolean;
  mtimeMs: number;
}

const DEFAULT_CAPACITY = 100;
const DEFAULT_TTL_MS   = 30_000; // 30s

/**
 * 文件读取 LRU 缓存
 *
 * 使用方式：
 * ```ts
 * const cache = new FileReadCache();
 * const result = cache.read('/path/to/file.ts');
 * ```
 */
export class FileReadCache {
  private cache: LRUCache<CacheEntry>;

  constructor(
    capacity = DEFAULT_CAPACITY,
    ttlMs    = DEFAULT_TTL_MS
  ) {
    this.cache = new LRUCache<CacheEntry>(capacity, { ttlMs });
  }

  /** 生成缓存键 */
  private cacheKey(filePath: string, offset: number, limit: number): string {
    return `${filePath}::${offset}::${limit}`;
  }

  /**
   * 读取文件（优先从缓存）
   *
   * 若文件 mtime 已变更则跳过缓存，重新读取并更新。
   */
  read(filePath: string, options: FileReadOptions = {}): FileReadResult {
    const offset = options.offset ?? 0;
    const limit  = options.limit  ?? 200;
    const key    = this.cacheKey(filePath, offset, limit);

    // 检查文件 mtime（用于缓存有效性验证）
    let currentMtime = 0;
    try {
      currentMtime = fs.statSync(filePath).mtimeMs;
    } catch {
      // 文件不存在，直接返回错误（不缓存）
      return {
        content: `读取失败: ENOENT: no such file or directory, open '${filePath}'`,
        isError: true,
        fromCache: false,
      };
    }

    // 缓存命中：检查 mtime
    const cached = this.cache.get(key);
    if (cached && cached.mtimeMs === currentMtime) {
      return {
        content: cached.content,
        isError: cached.isError,
        fromCache: true,
        mtimeMs: cached.mtimeMs,
      };
    }

    // 缓存未命中或 mtime 变更：重新读取
    let content: string;
    let isError = false;

    try {
      const raw   = fs.readFileSync(filePath, 'utf-8');
      const lines = raw.split('\n').slice(offset, offset + limit);
      content = lines.map((l, i) => `${offset + i + 1}\t${l}`).join('\n');
    } catch (e: any) {
      content = `读取失败: ${e.message}`;
      isError = true;
    }

    // 写入缓存（仅成功读取时缓存）
    if (!isError) {
      this.cache.set(key, { content, isError, mtimeMs: currentMtime });
    }

    return { content, isError, fromCache: false, mtimeMs: currentMtime };
  }

  /**
   * 使指定文件的所有缓存条目失效
   */
  invalidate(filePath: string): void {
    const keysToDelete = this.cache.keys().filter(k => k.startsWith(`${filePath}::`));
    for (const k of keysToDelete) {
      this.cache.delete(k);
    }
  }

  /** 清空所有缓存 */
  clear(): void {
    this.cache.clear();
  }

  /** 当前缓存大小 */
  get size(): number {
    return this.cache.size;
  }

  /** 缓存统计 */
  stats() {
    return this.cache.stats();
  }
}

/** 全局默认单例（100项，TTL 30s） */
let _defaultCache: FileReadCache | null = null;

export function getDefaultFileReadCache(): FileReadCache {
  if (!_defaultCache) {
    _defaultCache = new FileReadCache();
  }
  return _defaultCache;
}

/** 重置全局单例（测试用） */
export function resetDefaultFileReadCache(): void {
  _defaultCache = null;
}
