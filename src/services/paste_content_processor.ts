export type ContentType = 'json' | 'code' | 'text';
const LARGE_THRESHOLD = 5000;

export class PasteContentProcessor {
  detectType(content: string): ContentType {
    const trimmed = content.trim();
    if ((trimmed.startsWith('{') && trimmed.endsWith('}')) ||
        (trimmed.startsWith('[') && trimmed.endsWith(']'))) {
      try { JSON.parse(trimmed); return 'json'; } catch {}
    }
    if (/function\s+\w+|=>|class\s+\w+|import\s+|const\s+|let\s+|var\s+/.test(content)) return 'code';
    return 'text';
  }

  truncate(content: string, maxLength: number): string {
    if (content.length <= maxLength) return content;
    return content.slice(0, maxLength) + '...';
  }

  wrapInCodeBlock(content: string, language = ''): string {
    return `\`\`\`${language}\n${content}\n\`\`\``;
  }

  isLarge(content: string): boolean {
    return content.length > LARGE_THRESHOLD;
  }

  sanitize(content: string): string {
    return content.replace(/\x00/g, '');
  }
}
