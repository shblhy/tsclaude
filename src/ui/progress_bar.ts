/**
 * 第5层：UI层 - ProgressBar
 *
 * 核心职责：
 * - 命令行进度条
 */

export interface ProgressBarOptions {
  total: number;
  width?: number;
  format?: string;
  output?: (text: string) => void;
}

export class ProgressBar {
  private total: number;
  private current = 0;
  private width: number;
  private format: string;
  private output: (text: string) => void;

  constructor(options: ProgressBarOptions) {
    this.total = options.total;
    this.width = options.width ?? 40;
    this.format = options.format ?? '[{bar}] {percentage}% {value}/{total}';
    this.output = options.output ?? ((text) => process.stdout.write(`\r${text}`));
  }

  update(value: number): void {
    this.current = Math.min(value, this.total);
    this.render();
  }

  increment(amount: number = 1): void {
    this.update(this.current + amount);
  }

  private render(): void {
    const percentage = Math.floor((this.current / this.total) * 100);
    const filled = Math.floor((this.current / this.total) * this.width);
    const empty = this.width - filled;

    const bar = '█'.repeat(filled) + '░'.repeat(empty);

    const text = this.format
      .replace('{bar}', bar)
      .replace('{percentage}', String(percentage))
      .replace('{value}', String(this.current))
      .replace('{total}', String(this.total));

    this.output(text);
  }
}
