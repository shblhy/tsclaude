/**
 * 第4层：工具层 - WebSearch 工具
 *
 * 对应 Claude Code 的 WebSearchTool.ts
 * 通过搜索引擎查询实时信息，返回标题、摘要、URL
 *
 * 注：当前为模拟实现，返回预设结果
 * 生产环境应集成真实搜索 API（需要网络代理或 API key）
 */
import type { Tool, ToolResult } from './base.js';

interface SearchResult {
  title: string;
  url: string;
  snippet: string;
}

export class WebSearchTool implements Tool {
  name = 'WebSearch';
  description = '搜索网页获取实时信息（返回标题、摘要、URL）';
  inputSchema = {
    type: 'object',
    properties: {
      query: {
        type: 'string',
        description: '搜索关键词',
      },
      max_results: {
        type: 'number',
        description: '最大结果数（默认 5）',
      },
    },
    required: ['query'],
  };

  isConcurrencySafe() { return true; }
  isReadOnly() { return true; }

  async execute(input: { query: string; max_results?: number }): Promise<ToolResult> {
    const maxResults = input.max_results ?? 5;

    // 模拟搜索结果（生产环境应调用真实 API）
    const results = this.mockSearch(input.query, maxResults);

    if (results.length === 0) {
      return { content: '未找到相关结果', isError: false };
    }

    const formatted = results.map((r, i) =>
      `${i + 1}. ${r.title}\n   ${r.url}\n   ${r.snippet}`
    ).join('\n\n');

    return { content: formatted, isError: false };
  }

  private mockSearch(query: string, maxResults: number): SearchResult[] {
    // 模拟搜索结果库
    const mockDb: Record<string, SearchResult[]> = {
      'TypeScript': [
        {
          title: 'TypeScript: JavaScript With Syntax For Types',
          url: 'https://www.typescriptlang.org/',
          snippet: 'TypeScript extends JavaScript by adding types to the language.',
        },
        {
          title: 'TypeScript Documentation',
          url: 'https://www.typescriptlang.org/docs/',
          snippet: 'The TypeScript Handbook is a comprehensive guide to the TypeScript language.',
        },
        {
          title: 'TypeScript - GitHub',
          url: 'https://github.com/microsoft/TypeScript',
          snippet: 'TypeScript is a superset of JavaScript that compiles to clean JavaScript output.',
        },
      ],
      'JavaScript': [
        {
          title: 'JavaScript | MDN',
          url: 'https://developer.mozilla.org/en-US/docs/Web/JavaScript',
          snippet: 'JavaScript (JS) is a lightweight interpreted programming language.',
        },
        {
          title: 'JavaScript.info - The Modern JavaScript Tutorial',
          url: 'https://javascript.info/',
          snippet: 'Modern JavaScript Tutorial: simple, but detailed explanations with examples.',
        },
      ],
    };

    // 查找匹配的结果
    for (const [key, results] of Object.entries(mockDb)) {
      if (query.toLowerCase().includes(key.toLowerCase())) {
        return results.slice(0, maxResults);
      }
    }

    // 默认返回通用结果
    return [
      {
        title: `Search results for: ${query}`,
        url: `https://www.google.com/search?q=${encodeURIComponent(query)}`,
        snippet: `模拟搜索结果。生产环境应集成真实搜索 API。`,
      },
    ];
  }
}

