/**
 * OutputFormatDetector - 输出格式检测器
 *
 * 自动检测文本内容的格式类型（JSON/XML/CSV/Markdown/PlainText），
 * 判断格式是否为结构化数据。
 */
export enum OutputFormat {
  JSON = 'json',
  XML = 'xml',
  CSV = 'csv',
  Markdown = 'markdown',
  PlainText = 'plain-text',
}

export class OutputFormatDetector {
  detect(text: string): OutputFormat {
    const trimmed = text.trim();
    if (!trimmed) return OutputFormat.PlainText;

    // JSON
    if ((trimmed.startsWith('{') && trimmed.endsWith('}')) ||
        (trimmed.startsWith('[') && trimmed.endsWith(']'))) {
      try {
        JSON.parse(trimmed);
        return OutputFormat.JSON;
      } catch { /* not JSON */ }
    }

    // XML
    if (trimmed.startsWith('<') && trimmed.includes('</')) {
      return OutputFormat.XML;
    }

    // Markdown
    if (/^#{1,6}\s/m.test(trimmed) || /^```/.test(trimmed) || /\*\*/.test(trimmed)) {
      return OutputFormat.Markdown;
    }

    // CSV: multiple lines each with same comma count
    const lines = trimmed.split('\n');
    if (lines.length >= 2) {
      const commaCounts = lines.map(l => (l.match(/,/g) ?? []).length);
      if (commaCounts[0] > 0 && commaCounts.every(c => c === commaCounts[0])) {
        return OutputFormat.CSV;
      }
    }

    return OutputFormat.PlainText;
  }

  isStructured(format: OutputFormat): boolean {
    return format === OutputFormat.JSON ||
           format === OutputFormat.XML ||
           format === OutputFormat.CSV;
  }
}
