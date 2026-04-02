/**
 * 第3层：服务层 - 工具 Schema 序列化缓存
 *
 * 缓存工具 JSON Schema 序列化结果，避免每次 API 调用都重新序列化：
 * - 以工具名 + schema 内容哈希为键
 * - 缓存 JSON.stringify 结果和解析后的 API tool 对象
 * - 支持批量序列化（toolset）
 * - 工具 schema 变更时自动失效
 */
import type { Tool } from '../tools/base.js';

/** Anthropic API 工具定义格式 */
export interface ApiToolDef {
  name: string;
  description: string;
  input_schema: object;
}

/** 单个工具 schema 缓存条目 */
interface SchemaCacheEntry {
  /** 序列化后的 JSON 字符串（用于哈希比较） */
  schemaJson: string;
  /** 工具描述（用于失效检测） */
  description: string;
  /** 序列化后的 API tool 对象 */
  apiDef: ApiToolDef;
}

/**
 * 工具 Schema 序列化缓存
 *
 * 使用方式：
 * ```ts
 * const cache = new ToolSchemaCache();
 * const apiDefs = cache.serializeTools(tools);
 * ```
 */
export class ToolSchemaCache {
  private cache = new Map<string, SchemaCacheEntry>();
  private _hits = 0;
  private _misses = 0;

  /**
   * 序列化单个工具为 Anthropic API 格式
   *
   * 若工具 schema 和 description 未变更，直接返回缓存对象。
   */
  serializeTool(tool: Tool): ApiToolDef {
    const schemaJson = JSON.stringify(tool.inputSchema);
    const cached = this.cache.get(tool.name);

    // 缓存命中：schema 和 description 均未变化
    if (
      cached &&
      cached.schemaJson === schemaJson &&
      cached.description === tool.description
    ) {
      this._hits++;
      return cached.apiDef;
    }

    // 缓存未命中或内容变更：重新序列化
    this._misses++;
    const apiDef: ApiToolDef = {
      name: tool.name,
      description: tool.description,
      input_schema: tool.inputSchema,
    };

    this.cache.set(tool.name, {
      schemaJson,
      description: tool.description,
      apiDef,
    });

    return apiDef;
  }

  /**
   * 批量序列化工具数组
   */
  serializeTools(tools: Tool[]): ApiToolDef[] {
    return tools.map(t => this.serializeTool(t));
  }

  /**
   * 使指定工具名的缓存失效
   */
  invalidate(toolName: string): void {
    this.cache.delete(toolName);
  }

  /**
   * 清空所有缓存
   */
  clear(): void {
    this.cache.clear();
    this._hits = 0;
    this._misses = 0;
  }

  /**
   * 当前缓存工具数量
   */
  get size(): number {
    return this.cache.size;
  }

  /**
   * 缓存统计
   */
  stats(): { size: number; hits: number; misses: number; hitRate: number } {
    const total = this._hits + this._misses;
    return {
      size: this.cache.size,
      hits: this._hits,
      misses: this._misses,
      hitRate: total > 0 ? this._hits / total : 0,
    };
  }

  /**
   * 检查某工具是否已缓存
   */
  has(toolName: string): boolean {
    return this.cache.has(toolName);
  }
}

/** 全局默认单例 */
let _defaultCache: ToolSchemaCache | null = null;

export function getDefaultToolSchemaCache(): ToolSchemaCache {
  if (!_defaultCache) {
    _defaultCache = new ToolSchemaCache();
  }
  return _defaultCache;
}

/** 重置全局单例（测试用） */
export function resetDefaultToolSchemaCache(): void {
  _defaultCache = null;
}
