/**
 * LineRangeSelector - 行范围选择器
 *
 * 从多行文本中选取指定行范围（1-indexed），
 * 支持行号显示、边界夹紧、空文本处理。
 */
export class LineRangeSelector {
  select(text: string, startLine: number, endLine: number): string {
    if (!text) return '';
    if (startLine > endLine) return '';

    const lines = text.split('\n');
    const total = lines.length;

    const start = Math.max(1, startLine) - 1;
    const end = Math.min(total, endLine);

    return lines.slice(start, end).join('\n');
  }

  getLineCount(text: string): number {
    if (!text) return 0;
    return text.split('\n').length;
  }

  selectWithNumbers(text: string, startLine: number, endLine: number): string {
    if (!text) return '';
    const lines = text.split('\n');
    const total = lines.length;

    const start = Math.max(1, startLine) - 1;
    const end = Math.min(total, endLine);

    return lines
      .slice(start, end)
      .map((line, i) => `${start + i + 1}: ${line}`)
      .join('\n');
  }
}
