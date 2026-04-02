/**
 * 第5层：基础设施层 - 文件状态缓存
 *
 * 对应 Claude Code 的 fileStateCache.ts
 *
 * 核心职责：
 * - 缓存文件读取状态（内容 + 时间戳 + offset/limit）
 * - 路径规范化：确保相对路径和绝对路径一致性
 * - LRU 淘汰：基于条目数和总大小双重限制
 * - 内存安全：防止大文件撑爆内存
 *
 * 用途：
 * - Edit/Write 工具检查文件是否已被 Read
 * - 避免重复读取相同文件
 * - 跟踪文件修改状态
 */
import { normalize } from 'node:path';
import { LRUCache } from './lru_cache.js';

export interface FileState {
  content: string;
  timestamp: number;
  offset: number | undefined;
  limit: number | undefined;
  /** 是否为部分视图（如 CLAUDE.md 自动注入时被截断） */
  isPartialView?: boolean;
}

const DEFAULT_MAX_ENTRIES = 100;
const DEFAULT_MAX_SIZE_BYTES = 25 * 1024 * 1024; // 25MB

/**
 * 文件状态缓存
 *
 * 特性：
 * - 路径规范化：/foo/../bar → /bar
 * - LRU 淘汰：超过条目数或总大小时淘汰最旧条目
 * - 大小计算：基于 content 字节数
 */
export class FileStateCache {
  private cache: LRUCache<FileState>;

  constructor(
    maxEntries: number = DEFAULT_MAX_ENTRIES,
    maxSizeBytes: number = DEFAULT_MAX_SIZE_BYTES
  ) {
    this.cache = new LRUCache<FileState>(maxEntries, {
      ttlMs: Infinity, // 不自动过期，由调用方控制
      maxSizeBytes,
      sizeCalculation: (value) => Math.max(1, Buffer.byteLength(value.content)),
    });
  }

  get(key: string): FileState | undefined {
    return this.cache.get(normalize(key));
  }

  set(key: string, value: FileState): this {
    this.cache.set(normalize(key), value);
    return this;
  }

  has(key: string): boolean {
    return this.cache.has(normalize(key));
  }

  delete(key: string): boolean {
    return this.cache.delete(normalize(key));
  }

  clear(): void {
    this.cache.clear();
  }

  get size(): number {
    return this.cache.size;
  }

  get max(): number {
    return this.cache.capacity;
  }

  get maxSize(): number {
    return this.cache.options.maxSizeBytes ?? 0;
  }

  get calculatedSize(): number {
    return this.cache.totalSize;
  }

  keys(): IterableIterator<string> {
    return this.cache.keys();
  }

  entries(): IterableIterator<[string, FileState]> {
    return this.cache.entries();
  }
}

/** 全局默认单例 */
let _defaultCache: FileStateCache | null = null;

export function getDefaultFileStateCache(): FileStateCache {
  if (!_defaultCache) {
    _defaultCache = new FileStateCache();
  }
  return _defaultCache;
}

/** 重置全局单例（测试用） */
export function resetDefaultFileStateCache(): void {
  _defaultCache = null;
}
