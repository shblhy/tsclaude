/**
 * 代码块提取器
 *
 * 从 Markdown 文本中提取代码块（```language ... ```）。
 * 功能：
 * - extract(text) 提取所有代码块
 * - extractFirst(text) 提取第一个代码块
 * - extractByLanguage(text, lang) 按语言过滤
 * - 记录代码块索引、语言、内容
 * - 忽略未闭合的代码块
 */

/** 代码块 */
export interface CodeBlock {
  /** 语言标识（如 "js", "python"，无标识时为空字符串） */
  language: string;
  /** 代码内容（不含开闭标记） */
  code: string;
  /** 在文本中的索引（第几个代码块，从 0 开始） */
  index: number;
}

/**
 * 代码块提取器
 */
export class CodeBlockExtractor {
  /**
   * 提取所有代码块
   */
  static extract(text: string): CodeBlock[] {
    const blocks: CodeBlock[] = [];
    const pattern = /```([a-z0-9_+-]*)\n([\s\S]*?)```/gi;
    let match;
    let index = 0;

    while ((match = pattern.exec(text)) !== null) {
      const language = match[1] || '';
      const code = match[2];
      blocks.push({ language, code, index: index++ });
    }

    return blocks;
  }

  /**
   * 提取第一个代码块
   */
  static extractFirst(text: string): CodeBlock | undefined {
    const blocks = this.extract(text);
    return blocks[0];
  }

  /**
   * 按语言过滤代码块
   */
  static extractByLanguage(text: string, language: string): CodeBlock[] {
    const blocks = this.extract(text);
    return blocks.filter(b => b.language === language);
  }
}
