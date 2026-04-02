/**
 * 第5层：UI层 - Spinner
 *
 * 核心职责：
 * - 命令行加载动画
 */

export interface SpinnerOptions {
  text?: string;
  interval?: number;
  output?: (text: string) => void;
}

export class Spinner {
  private text: string;
  private interval: number;
  private output: (text: string) => void;
  private timer?: ReturnType<typeof setInterval>;
  private frameIndex = 0;
  private frames = ['⠋', '⠙', '⠹', '⠸', '⠼', '⠴', '⠦', '⠧', '⠇', '⠏'];

  constructor(options: SpinnerOptions = {}) {
    this.text = options.text ?? '';
    this.interval = options.interval ?? 80;
    this.output = options.output ?? ((text) => process.stdout.write(`\r${text}`));
  }

  start(): void {
    if (this.timer) return;

    this.timer = setInterval(() => {
      const frame = this.frames[this.frameIndex];
      this.output(`${frame} ${this.text}`);
      this.frameIndex = (this.frameIndex + 1) % this.frames.length;
    }, this.interval);
  }

  stop(): void {
    if (this.timer) {
      clearInterval(this.timer);
      this.timer = undefined;
      this.output('\r\x1b[K');
    }
  }

  setText(text: string): void {
    this.text = text;
  }

  succeed(text?: string): void {
    this.stop();
    this.output(`✓ ${text ?? this.text}\n`);
  }

  fail(text?: string): void {
    this.stop();
    this.output(`✗ ${text ?? this.text}\n`);
  }
}
