export interface CodeBlock {
  language: string;
  code: string;
  startLine: number;
  endLine: number;
}

export class MarkdownCodeFenceParser {
  extractBlocks(markdown: string): CodeBlock[] {
    const blocks: CodeBlock[] = [];
    const lines = markdown.split("\n");
    let i = 0;
    while (i < lines.length) {
      const line = lines[i];
      const fenceMatch = line.match(/^(`{3,}|~{3,})(\w*)/);
      if (fenceMatch) {
        const fence = fenceMatch[1];
        const language = fenceMatch[2] ?? "";
        const startLine = i + 1; // 1-based
        const codeLines: string[] = [];
        i++;
        while (i < lines.length && !lines[i].startsWith(fence)) {
          codeLines.push(lines[i]);
          i++;
        }
        const endLine = i + 1; // 1-based, closing fence line
        blocks.push({ language, code: codeLines.join("\n"), startLine, endLine });
      }
      i++;
    }
    return blocks;
  }

  extractByLanguage(markdown: string, language: string): CodeBlock[] {
    return this.extractBlocks(markdown).filter(
      b => b.language.toLowerCase() === language.toLowerCase()
    );
  }

  hasCodeBlock(markdown: string): boolean {
    return /^(`{3,}|~{3,})/m.test(markdown);
  }

  countBlocks(markdown: string): number {
    return this.extractBlocks(markdown).length;
  }

  stripCodeBlocks(markdown: string): string {
    return markdown.replace(/^(`{3,}|~{3,})\w*\n[\s\S]*?\n\1$/gm, "").trim();
  }
}
