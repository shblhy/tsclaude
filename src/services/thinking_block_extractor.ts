/**
 * ThinkingBlockExtractor - 扩展思考块提取器
 *
 * 处理 Claude API 返回的 extended thinking 内容块
 * 对应 Claude Code 中对 thinking block 的渲染与过滤逻辑
 */

export interface ContentBlock {
  type: string;
  text?: string;
  thinking?: string;
  data?: string;
  [key: string]: unknown;
}

export class ThinkingBlockExtractor {
  /** 提取所有有效的 thinking 文本 */
  extractThinking(content: ContentBlock[]): string[] {
    return content
      .filter(b => b.type === 'thinking' && typeof b.thinking === 'string')
      .map(b => b.thinking as string);
  }

  /** 提取所有 text 块的文本 */
  extractText(content: ContentBlock[]): string[] {
    return content
      .filter(b => b.type === 'text' && typeof b.text === 'string')
      .map(b => b.text as string);
  }

  /** 检测内容数组中是否含有 thinking 块 */
  hasThinking(content: ContentBlock[]): boolean {
    return content.some(b => b.type === 'thinking');
  }

  /** 移除所有 thinking 块，只保留其他类型 */
  stripThinking(content: ContentBlock[]): ContentBlock[] {
    return content.filter(b => b.type !== 'thinking');
  }

  /** 将所有 thinking 块文本合并为单个字符串 */
  combineThinking(content: ContentBlock[]): string {
    return this.extractThinking(content).join('\n\n');
  }

  /** 估算 thinking 块的 token 数（字符数 / 4 近似） */
  estimateThinkingTokens(content: ContentBlock[]): number {
    const totalChars = this.extractThinking(content)
      .reduce((sum, t) => sum + t.length, 0);
    return Math.ceil(totalChars / 4);
  }
}
