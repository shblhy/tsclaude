/**
 * InlineCodeExtractor - 内联代码块提取器
 *
 * 从 Markdown 文本中提取：
 * - ``` 围栏代码块（可带语言标记）
 * - `inline` 反引号代码片段
 */

export interface FencedCodeBlock {
  language: string;
  code: string;
  /** 块在原始文本中的起始位置 */
  start: number;
  /** 块在原始文本中的结束位置 */
  end: number;
}

export class InlineCodeExtractor {
  /** 提取所有围栏代码块 */
  extractFencedBlocks(text: string): FencedCodeBlock[] {
    const blocks: FencedCodeBlock[] = [];
    // 匹配 ```lang\n...code...\n``` 格式
    const regex = /```([^\n`]*)\n([\s\S]*?)```/g;
    let match: RegExpExecArray | null;
    while ((match = regex.exec(text)) !== null) {
      blocks.push({
        language: match[1].trim(),
        code: match[2],
        start: match.index,
        end: match.index + match[0].length,
      });
    }
    return blocks;
  }

  /** 提取所有内联反引号代码片段（排除三重反引号内的内容） */
  extractInlineCode(text: string): string[] {
    // 先去除围栏代码块再提取内联代码
    const stripped = text.replace(/```[\s\S]*?```/g, '');
    const snippets: string[] = [];
    const regex = /`([^`]+)`/g;
    let match: RegExpExecArray | null;
    while ((match = regex.exec(stripped)) !== null) {
      snippets.push(match[1]);
    }
    return snippets;
  }

  /** 按语言标记过滤代码块 */
  filterByLanguage(blocks: FencedCodeBlock[], language: string): FencedCodeBlock[] {
    if (!language) return [];
    return blocks.filter(b => b.language === language);
  }

  /** 统计各语言标记出现的次数 */
  countByLanguage(blocks: FencedCodeBlock[]): Map<string, number> {
    const counts = new Map<string, number>();
    for (const block of blocks) {
      const lang = block.language;
      counts.set(lang, (counts.get(lang) ?? 0) + 1);
    }
    return counts;
  }
}
