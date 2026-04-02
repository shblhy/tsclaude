/**
 * 第3层：服务层 - Debug Filter 调试过滤器
 *
 * 对应 Claude Code 的 src/utils/debugFilter.ts
 *
 * 核心职责：
 * - 解析调试过滤字符串（include/exclude 模式）
 * - 从调试消息中提取分类标签
 * - 判断消息是否应该显示
 *
 * 过滤语法：
 * - "api,hooks"    → 仅显示 api 和 hooks 分类
 * - "!1p,!file"   → 排除 1p 和 file 分类
 * - 混合 include/exclude → 无效，返回 null
 */

export type DebugFilter = {
  include: string[];
  exclude: string[];
  isExclusive: boolean;
};

/**
 * 解析调试过滤字符串
 *
 * @param filterString - 逗号分隔的过滤规则，! 前缀表示排除
 * @returns 解析后的过滤器，或 null（无过滤/无效输入）
 */
export function parseDebugFilter(filterString?: string): DebugFilter | null {
  if (!filterString || filterString.trim() === '') {
    return null;
  }

  const filters = filterString
    .split(',')
    .map(f => f.trim())
    .filter(Boolean);

  if (filters.length === 0) {
    return null;
  }

  const hasExclusive = filters.some(f => f.startsWith('!'));
  const hasInclusive = filters.some(f => !f.startsWith('!'));

  // 混合模式无效
  if (hasExclusive && hasInclusive) {
    return null;
  }

  const cleanFilters = filters.map(f => f.replace(/^!/, '').toLowerCase());

  return {
    include: hasExclusive ? [] : cleanFilters,
    exclude: hasExclusive ? cleanFilters : [],
    isExclusive: hasExclusive,
  };
}

/**
 * 从调试消息中提取分类标签
 *
 * 支持的模式：
 * - "category: message"                 → ["category"]
 * - "[CATEGORY] message"                → ["category"]
 * - 'MCP server "name": message'        → ["mcp", "name"]
 * - "[ANT-ONLY] 1P event: tengu_timer"  → ["ant-only", "1p"]
 */
export function extractDebugCategories(message: string): string[] {
  const categories: string[] = [];

  // MCP server "servername" 模式（优先检查）
  const mcpMatch = message.match(/^MCP server ["']([^"']+)["']/);
  if (mcpMatch && mcpMatch[1]) {
    categories.push('mcp');
    categories.push(mcpMatch[1].toLowerCase());
  } else {
    // "category: message" 简单前缀模式
    const prefixMatch = message.match(/^([^:[]+):/);
    if (prefixMatch && prefixMatch[1]) {
      categories.push(prefixMatch[1].trim().toLowerCase());
    }
  }

  // [CATEGORY] 方括号模式
  const bracketMatch = message.match(/^\[([^\]]+)]/);
  if (bracketMatch && bracketMatch[1]) {
    categories.push(bracketMatch[1].trim().toLowerCase());
  }

  // 1P event 特殊模式
  if (message.toLowerCase().includes('1p event:')) {
    categories.push('1p');
  }

  // 二级分类
  const secondaryMatch = message.match(
    /:\s*([^:]+?)(?:\s+(?:type|mode|status|event))?:/,
  );
  if (secondaryMatch && secondaryMatch[1]) {
    const secondary = secondaryMatch[1].trim().toLowerCase();
    if (secondary.length < 30 && !secondary.includes(' ')) {
      categories.push(secondary);
    }
  }

  // 去重
  return Array.from(new Set(categories));
}

/**
 * 判断指定分类的消息是否应该显示
 */
export function shouldShowDebugCategories(
  categories: string[],
  filter: DebugFilter | null,
): boolean {
  if (!filter) {
    return true;
  }

  if (categories.length === 0) {
    return false;
  }

  if (filter.isExclusive) {
    return !categories.some(cat => filter.exclude.includes(cat));
  } else {
    return categories.some(cat => filter.include.includes(cat));
  }
}

/**
 * 端到端：判断调试消息是否应该显示
 */
export function shouldShowDebugMessage(
  message: string,
  filter: DebugFilter | null,
): boolean {
  if (!filter) {
    return true;
  }
  const categories = extractDebugCategories(message);
  return shouldShowDebugCategories(categories, filter);
}
