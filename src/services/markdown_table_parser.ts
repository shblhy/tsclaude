/**
 * Markdown 表格解析器
 *
 * 解析 Markdown 表格为结构化数据。
 * 功能：
 * - parse(markdown) 解析单个表格
 * - extractAll(markdown) 提取所有表格
 * - 对齐信息解析（:--- / :---: / ---:）
 * - toJSON() 转为对象数组
 * - 列数不一致时自动补齐/截断
 */

/** 单元格类型 */
export type TableCell = string;

/** 对齐方式 */
export type Alignment = 'left' | 'center' | 'right';

/** 表格数据 */
export interface TableData {
  /** 表头 */
  headers: string[];
  /** 对齐方式（与 headers 对应） */
  alignments: Alignment[];
  /** 数据行 */
  rows: TableCell[][];

  /** 转为对象数组（header 作为 key） */
  toJSON(): Record<string, string>[];
}

/**
 * Markdown 表格解析器
 */
export class MarkdownTableParser {
  /**
   * 解析单个表格（返回第一个找到的表格）
   */
  static parse(markdown: string): TableData | null {
    const tables = this.extractAll(markdown);
    return tables[0] ?? null;
  }

  /**
   * 提取所有表格
   */
  static extractAll(markdown: string): TableData[] {
    const lines = markdown.split('\n');
    const tables: TableData[] = [];
    let i = 0;

    while (i < lines.length) {
      // 查找表头行（包含 |）
      if (!lines[i].includes('|')) {
        i++;
        continue;
      }

      const headerLine = lines[i];
      const separatorLine = lines[i + 1];

      // 检查分隔行（必须是 | --- | --- | 格式）
      if (!separatorLine || !this.isSeparatorLine(separatorLine)) {
        i++;
        continue;
      }

      // 解析表头
      const headers = this.parseLine(headerLine);
      const alignments = this.parseAlignments(separatorLine, headers.length);

      // 解析数据行
      const rows: TableCell[][] = [];
      let j = i + 2;
      while (j < lines.length && lines[j].includes('|')) {
        const row = this.parseLine(lines[j]);
        // 列数对齐
        const normalizedRow = this.normalizeRow(row, headers.length);
        rows.push(normalizedRow);
        j++;
      }

      tables.push(this.createTableData(headers, alignments, rows));
      i = j;
    }

    return tables;
  }

  /**
   * 判断是否为分隔行
   */
  private static isSeparatorLine(line: string): boolean {
    return /^\s*\|[\s\-:|]+\|\s*$/.test(line);
  }

  /**
   * 解析一行为单元格数组
   */
  private static parseLine(line: string): string[] {
    return line
      .split('|')
      .slice(1, -1) // 去掉首尾空元素
      .map(cell => cell.trim());
  }

  /**
   * 解析对齐信息
   */
  private static parseAlignments(separatorLine: string, columnCount: number): Alignment[] {
    const cells = this.parseLine(separatorLine);
    const alignments: Alignment[] = [];

    for (let i = 0; i < columnCount; i++) {
      const cell = cells[i] ?? '---';
      if (cell.startsWith(':') && cell.endsWith(':')) {
        alignments.push('center');
      } else if (cell.endsWith(':')) {
        alignments.push('right');
      } else {
        alignments.push('left');
      }
    }

    return alignments;
  }

  /**
   * 规范化行（补齐或截断到指定列数）
   */
  private static normalizeRow(row: string[], columnCount: number): string[] {
    const normalized = [...row];
    while (normalized.length < columnCount) {
      normalized.push('');
    }
    return normalized.slice(0, columnCount);
  }

  /**
   * 创建 TableData 对象
   */
  private static createTableData(
    headers: string[],
    alignments: Alignment[],
    rows: TableCell[][],
  ): TableData {
    return {
      headers,
      alignments,
      rows,
      toJSON(): Record<string, string>[] {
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
}
