/**
 * TextTruncator - 文本截断工具
 *
 * 将超长文本截断到指定长度，支持自定义后缀、
 * 按行数截断、截断必要性判断。
 */
export class TextTruncator {
  truncate(text: string, maxLength: number, suffix: string = '...'): string {
    if (text.length <= maxLength) return text;
    if (maxLength === 0) return '';

    const truncateAt = maxLength - suffix.length;
    if (truncateAt <= 0) return text.slice(0, maxLength);

    return text.slice(0, truncateAt) + suffix;
  }

  truncateLines(text: string, maxLines: number): string {
    const lines = text.split('\n');
    if (lines.length <= maxLines) return text;

    const omitted = lines.length - maxLines;
    const kept = lines.slice(0, maxLines - 1);
    return [...kept, `... (${omitted} more lines omitted)`].join('\n');
  }

  isTruncationNeeded(text: string, maxLength: number): boolean {
    return text.length > maxLength;
  }
}
