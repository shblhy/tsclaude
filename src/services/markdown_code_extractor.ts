/**
 * MarkdownCodeExtractor - Markdown 代码块提取器
 *
 * 从 Markdown 文本中提取代码块，支持语言标签识别、
 * 多代码块提取、按语言过滤等功能。
 */
export interface CodeBlock {
  language: string;
  code: string;
}

const CODE_BLOCK_REGEX = /```(\w*)\n([\s\S]*?)```/g;

export class MarkdownCodeExtractor {
  extract(markdown: string): CodeBlock[] {
    const blocks: CodeBlock[] = [];
    let match: RegExpExecArray | null;
    const regex = new RegExp(CODE_BLOCK_REGEX.source, 'g');
    while ((match = regex.exec(markdown)) !== null) {
      const language = match[1] || '';
      const code = match[2].replace(/\n$/, '');
      blocks.push({ language, code });
    }
    return blocks;
  }

  extractByLanguage(markdown: string, language: string): CodeBlock[] {
    return this.extract(markdown).filter(b => b.language === language);
  }

  hasCodeBlocks(markdown: string): boolean {
    return this.extract(markdown).length > 0;
  }
}
