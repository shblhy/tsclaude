/**
 * 第5层：UI层 - Table
 *
 * 核心职责：
 * - 命令行表格显示
 */

export interface TableOptions {
  output?: (text: string) => void;
}

export class Table {
  private headers: string[] = [];
  private rows: string[][] = [];
  private output: (text: string) => void;

  constructor(options: TableOptions = {}) {
    this.output = options.output ?? ((text) => console.log(text));
  }

  setHeaders(headers: string[]): void {
    this.headers = headers;
  }

  addRow(row: string[]): void {
    this.rows.push(row);
  }

  clear(): void {
    this.headers = [];
    this.rows = [];
  }

  render(): void {
    if (this.headers.length === 0) return;

    const colWidths = this.calculateColumnWidths();
    const separator = this.createSeparator(colWidths);

    this.output(separator);
    this.output(this.formatRow(this.headers, colWidths));
    this.output(separator);

    for (const row of this.rows) {
      this.output(this.formatRow(row, colWidths));
    }

    this.output(separator);
  }

  private calculateColumnWidths(): number[] {
    const widths = this.headers.map(h => h.length);

    for (const row of this.rows) {
      row.forEach((cell, i) => {
        widths[i] = Math.max(widths[i] || 0, cell.length);
      });
    }

    return widths;
  }

  private formatRow(row: string[], widths: number[]): string {
    const cells = row.map((cell, i) => cell.padEnd(widths[i]));
    return `| ${cells.join(' | ')} |`;
  }

  private createSeparator(widths: number[]): string {
    const parts = widths.map(w => '-'.repeat(w));
    return `+-${parts.join('-+-')}-+`;
  }
}
