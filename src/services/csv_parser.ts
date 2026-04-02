/**
 * CSV 解析器
 *
 * 解析 CSV 文本为结构化数据。
 * 功能：
 * - parse(csv, options) 解析 CSV
 * - stringify(data) 生成 CSV
 * - 支持引号包裹字段（含逗号、换行符）
 * - 支持自定义分隔符
 * - hasHeader 选项（第一行作为 header）
 * - toObjects() 转为对象数组
 */

/** CSV 数据 */
export interface CsvData {
  /** 表头（hasHeader=true 时有值） */
  headers?: string[];
  /** 数据行 */
  rows: string[][];
  /** 转为对象数组（需要 headers） */
  toObjects(): Record<string, string>[];
}

/** 解析选项 */
export interface CsvParseOptions {
  /** 第一行是否为 header，默认 false */
  hasHeader?: boolean;
  /** 分隔符，默认 , */
  delimiter?: string;
}

/**
 * CSV 解析器
 */
export class CsvParser {
  /**
   * 解析 CSV 文本
   */
  static parse(csv: string, options: CsvParseOptions = {}): CsvData {
    const delimiter = options.delimiter ?? ',';
    const hasHeader = options.hasHeader ?? false;

    if (!csv.trim()) {
      return { rows: [], toObjects: () => [] };
    }

    const lines = this.splitLines(csv);
    const allRows = lines.map(line => this.parseLine(line, delimiter));

    let headers: string[] | undefined;
    let rows: string[][];

    if (hasHeader && allRows.length > 0) {
      headers = allRows[0];
      rows = allRows.slice(1);
    } else {
      rows = allRows;
    }

    return {
      headers,
      rows,
      toObjects(): Record<string, string>[] {
        if (!headers) return [];
        return rows.map(row => {
          const obj: Record<string, string> = {};
          headers.forEach((header, idx) => {
            obj[header] = row[idx] ?? '';
          });
          return obj;
        });
      },
    };
  }

  /**
   * 生成 CSV 文本
   */
  static stringify(data: CsvData, delimiter: string = ','): string {
    const lines: string[] = [];

    if (data.headers) {
      lines.push(data.headers.join(delimiter));
    }

    for (const row of data.rows) {
      const escaped = row.map(cell => this.escapeCell(cell, delimiter));
      lines.push(escaped.join(delimiter));
    }

    return lines.join('\n');
  }

  /**
   * 分割行（处理引号内的换行符）
   */
  private static splitLines(csv: string): string[] {
    const lines: string[] = [];
    let current = '';
    let inQuotes = false;

    for (let i = 0; i < csv.length; i++) {
      const char = csv[i];

      if (char === '"') {
        inQuotes = !inQuotes;
        current += char;
      } else if (char === '\n' && !inQuotes) {
        if (current.trim()) {
          lines.push(current);
        }
        current = '';
      } else {
        current += char;
      }
    }

    if (current.trim()) {
      lines.push(current);
    }

    return lines;
  }

  /**
   * 解析单行（处理引号和分隔符）
   */
  private static parseLine(line: string, delimiter: string): string[] {
    const cells: string[] = [];
    let current = '';
    let inQuotes = false;

    for (let i = 0; i < line.length; i++) {
      const char = line[i];

      if (char === '"') {
        inQuotes = !inQuotes;
      } else if (char === delimiter && !inQuotes) {
        cells.push(this.unescapeCell(current));
        current = '';
      } else {
        current += char;
      }
    }

    cells.push(this.unescapeCell(current));
    return cells;
  }

  /**
   * 转义单元格（需要引号时添加）
   */
  private static escapeCell(cell: string, delimiter: string): string {
    if (cell.includes(delimiter) || cell.includes('"') || cell.includes('\n')) {
      return `"${cell.replace(/"/g, '""')}"`;
    }
    return cell;
  }

  /**
   * 反转义单元格（去除引号）
   */
  private static unescapeCell(cell: string): string {
    const trimmed = cell.trim();
    if (trimmed.startsWith('"') && trimmed.endsWith('"')) {
      return trimmed.slice(1, -1).replace(/""/g, '"');
    }
    return trimmed;
  }
}
