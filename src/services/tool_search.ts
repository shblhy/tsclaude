/**
 * 第3层：业务逻辑层 - 工具搜索引擎
 *
 * 对应 Claude Code 的 ToolSearchTool.ts
 *
 * 核心职责：
 * - 延迟加载：避免一次性加载所有工具定义
 * - 语义搜索：基于关键词匹配工具名、description、searchHint
 * - 相关度排序：优先返回最相关的工具
 * - 性能优化：减少发送给 LLM 的工具数量，节省 token
 */
import type { Tool } from '../tools/base.js';

interface ToolMetadata {
  name: string;
  description: string;
  searchHint?: string;
}

/**
 * 工具搜索引擎
 *
 * 使用场景：
 * 1. 启动时只加载工具元数据（name + description + searchHint）
 * 2. LLM 需要工具时，通过关键词搜索相关工具
 * 3. 只将匹配的工具完整定义发送给 LLM
 */
export class ToolSearch {
  private tools: Tool[];
  private metadata: ToolMetadata[];

  constructor(tools: Tool[]) {
    this.tools = tools;
    this.metadata = tools.map(t => ({
      name: t.name,
      description: t.description,
      searchHint: (t as any).searchHint,
    }));
  }

  /**
   * 搜索工具
   *
   * @param query 搜索关键词
   * @returns 匹配的工具列表（按相关度排序）
   */
  search(query: string): Tool[] {
    // 空查询返回所有工具
    if (!query || query.trim().length === 0) {
      return [...this.tools];
    }

    const lowerQuery = query.toLowerCase();
    const scored: Array<{ tool: Tool; score: number }> = [];

    for (let i = 0; i < this.tools.length; i++) {
      const tool = this.tools[i];
      const meta = this.metadata[i];
      let score = 0;

      // 工具名精确匹配（最高权重）
      if (meta.name.toLowerCase() === lowerQuery) {
        score += 100;
      } else if (meta.name.toLowerCase().includes(lowerQuery)) {
        score += 50;
      }

      // description 匹配
      if (meta.description.toLowerCase().includes(lowerQuery)) {
        score += 30;
      }

      // searchHint 匹配
      if (meta.searchHint && meta.searchHint.toLowerCase().includes(lowerQuery)) {
        score += 20;
      }

      // 分词匹配（支持多关键词）
      const words = lowerQuery.split(/\s+/);
      for (const word of words) {
        if (word.length < 2) continue;
        if (meta.name.toLowerCase().includes(word)) score += 5;
        if (meta.description.toLowerCase().includes(word)) score += 3;
        if (meta.searchHint && meta.searchHint.toLowerCase().includes(word)) score += 2;
      }

      if (score > 0) {
        scored.push({ tool, score });
      }
    }

    // 按分数降序排序
    scored.sort((a, b) => b.score - a.score);

    return scored.map(s => s.tool);
  }

  /**
   * 获取所有工具元数据（用于初始化）
   */
  getAllMetadata(): ToolMetadata[] {
    return [...this.metadata];
  }

  /**
   * 获取工具总数
   */
  getToolCount(): number {
    return this.tools.length;
  }
}
