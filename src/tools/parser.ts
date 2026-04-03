/**
 * 第4层：工具层 - 解析工具
 *
 * 对应 Claude Code 的 src/tools/parser.ts
 *
 * 功能：
 * - 安全的 JSON 解析（带默认值）
 * - Query String 解析
 * - CSV 解析
 * - Markdown 转 HTML
 * - HTML 标签剥离
 * - 数字/布尔/日期解析
 */

export class Parser {
  static parseJSON<T>(str: string, defaultValue?: T): T | undefined {
    try {
      return JSON.parse(str);
    } catch {
      return defaultValue;
    }
  }

  static parseQueryString(query: string): Record<string, string> {
    return Object.fromEntries(
      query.split('&').map((pair) => {
        const [key, value] = pair.split('=');
        return [key, value];
      })
    );
  }

  static parseCSV(csv: string): Record<string, string>[] {
    const lines = csv.trim().split('\n');
    const headers = lines[0].split(',');
    return lines.slice(1).map((line) => {
      const values = line.split(',');
      return Object.fromEntries(headers.map((h, i) => [h, values[i]]));
    });
  }

  static parseMarkdown(md: string): string {
    return md
      .replace(/^### (.+)$/gm, '<h3>$1</h3>')
      .replace(/^## (.+)$/gm, '<h2>$1</h2>')
      .replace(/^# (.+)$/gm, '<h1>$1</h1>')
      .replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>')
      .replace(/\*(.+?)\*/g, '<em>$1</em>');
  }

  static parseHTML(html: string): string {
    return html.replace(/<[^>]*>/g, '');
  }

  static parseNumber(str: string, defaultValue?: number): number | undefined {
    const num = parseFloat(str);
    return isNaN(num) ? defaultValue : num;
  }

  static parseBoolean(str: string): boolean {
    return str === 'true' || str === '1';
  }

  static parseDate(str: string): Date | null {
    const date = new Date(str);
    return isNaN(date.getTime()) ? null : date;
  }
}
