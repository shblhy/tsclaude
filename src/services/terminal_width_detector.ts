export interface TerminalWidthOptions {
  override?: number;
  defaultWidth?: number;
  minWidth?: number;
  maxWidth?: number;
  forceFallback?: boolean;
  useEnvColumns?: boolean;
}

export class TerminalWidthDetector {
  private opts: TerminalWidthOptions;

  constructor(opts: TerminalWidthOptions = {}) {
    this.opts = opts;
  }

  detect(): number {
    let width = this.rawWidth();
    const min = this.opts.minWidth ?? 1;
    const max = this.opts.maxWidth ?? Infinity;
    return Math.min(max, Math.max(min, width));
  }

  private rawWidth(): number {
    if (this.opts.override !== undefined) return this.opts.override;

    if (this.opts.useEnvColumns) {
      const cols = process.env['COLUMNS'];
      if (cols) {
        const parsed = parseInt(cols, 10);
        if (!isNaN(parsed) && parsed > 0) return parsed;
      }
    }

    if (this.opts.forceFallback) return this.opts.defaultWidth ?? 80;

    const ttyWidth = process.stdout?.columns;
    if (ttyWidth && ttyWidth > 0) return ttyWidth;

    return this.opts.defaultWidth ?? 80;
  }

  isTTY(): boolean {
    return Boolean(process.stdout?.isTTY);
  }

  wrapText(text: string, width?: number): string {
    const maxWidth = width ?? this.detect();
    const words = text.split(' ');
    const lines: string[] = [];
    let current = '';

    for (const word of words) {
      if (current.length === 0) {
        current = word;
      } else if (current.length + 1 + word.length <= maxWidth) {
        current += ' ' + word;
      } else {
        lines.push(current);
        current = word;
      }
    }
    if (current.length > 0) lines.push(current);
    return lines.join('\n');
  }
}
