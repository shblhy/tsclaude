/**
 * ToolSchemaSerializer - 工具 Schema 序列化缓存
 *
 * 对应 Claude Code 的 toolSchemaCache.ts
 * 避免在每次 API 调用前重复序列化相同的工具定义，节省 CPU 开销。
 *
 * 策略：
 * - 以工具名称 + 描述 + 输入 Schema 内容哈希作为缓存键
 * - 命中缓存时直接返回已序列化的 JSON 字符串引用
 * - 统计 hit/miss 用于性能监控
 */

/** 工具输入 Schema（JSON Schema 子集） */
export interface JsonSchema {
  type: string;
  properties?: Record<string, JsonSchema | { type: string; description?: string }>;
  required?: string[];
  description?: string;
  [key: string]: unknown;
}

/** 工具 Schema 定义 */
export interface ToolSchema {
  name: string;
  description: string;
  inputSchema: JsonSchema;
}

/** 缓存统计 */
export interface CacheStats {
  hits: number;
  misses: number;
  size: number;
}

/**
 * ToolSchemaSerializer
 *
 * 全局单例缓存，为工具 Schema 序列化提供 memoization。
 */
export class ToolSchemaSerializer {
  private cache = new Map<string, string>();
  private hits = 0;
  private misses = 0;

  /**
   * 序列化单个工具 Schema
   * 命中缓存时返回同一字符串引用（不重新序列化）
   */
  serialize(schema: ToolSchema): string {
    const key = this.computeCacheKey(schema);
    const cached = this.cache.get(key);
    if (cached !== undefined) {
      this.hits++;
      return cached;
    }

    this.misses++;
    const serialized = JSON.stringify({
      name: schema.name,
      description: schema.description,
      input_schema: schema.inputSchema,
    });
    this.cache.set(key, serialized);
    return serialized;
  }

  /**
   * 批量序列化工具 Schema 列表
   */
  serializeAll(schemas: ToolSchema[]): string[] {
    return schemas.map(s => this.serialize(s));
  }

  /**
   * 计算 Schema 的缓存键
   * 基于 name + description + inputSchema 内容
   */
  computeCacheKey(schema: ToolSchema): string {
    // 使用稳定的字符串化作为内容哈希
    // 对于生产环境可以替换为真正的哈希函数
    return `${schema.name}::${schema.description}::${stableStringify(schema.inputSchema)}`;
  }

  /**
   * 使指定工具的缓存失效
   */
  invalidate(toolName: string): void {
    // 找到所有以该工具名称开头的缓存键并删除
    const keysToDelete: string[] = [];
    for (const key of this.cache.keys()) {
      if (key.startsWith(`${toolName}::`)) {
        keysToDelete.push(key);
      }
    }
    for (const key of keysToDelete) {
      this.cache.delete(key);
    }
    // 重置统计（invalidate 后统计清零）
    this.hits = 0;
    this.misses = 0;
  }

  /**
   * 清除所有缓存并重置统计
   */
  clear(): void {
    this.cache.clear();
    this.hits = 0;
    this.misses = 0;
  }

  /**
   * 获取缓存统计信息
   */
  getCacheStats(): CacheStats {
    return {
      hits: this.hits,
      misses: this.misses,
      size: this.cache.size,
    };
  }
}

/**
 * 稳定序列化（键按字母顺序排列）
 * 确保相同内容的对象产生相同的字符串
 */
function stableStringify(obj: unknown): string {
  if (obj === null || obj === undefined) return String(obj);
  if (typeof obj !== 'object') return JSON.stringify(obj);
  if (Array.isArray(obj)) {
    return '[' + obj.map(stableStringify).join(',') + ']';
  }
  const keys = Object.keys(obj as Record<string, unknown>).sort();
  const pairs = keys.map(
    k => `${JSON.stringify(k)}:${stableStringify((obj as Record<string, unknown>)[k])}`
  );
  return '{' + pairs.join(',') + '}';
}
