const ANSI_RESET = "\x1b[0m";
const ANSI_STRIP_RE = /\x1b\[[0-9;]*m/g;

const DEFAULT_COLORS: Record<string, string> = {
  error:   "\x1b[31m",   // red
  success: "\x1b[32m",   // green
  warning: "\x1b[33m",   // yellow
  info:    "\x1b[36m",   // cyan
  bold:    "\x1b[1m",
  dim:     "\x1b[2m",
  muted:   "\x1b[90m",   // bright black / gray
  prompt:  "\x1b[34m",   // blue
  tool:    "\x1b[35m",   // magenta
};

interface Options {
  noColor?: boolean;
}

export class TerminalColorScheme {
  private colors: Map<string, string>;
  private readonly noColor: boolean;

  constructor(options: Options = {}) {
    this.noColor = options.noColor ?? false;
    this.colors = new Map(Object.entries(DEFAULT_COLORS));
  }

  get(name: string): string | undefined {
    return this.colors.get(name);
  }

  set(name: string, code: string): void {
    this.colors.set(name, code);
  }

  has(name: string): boolean {
    return this.colors.has(name);
  }

  apply(name: string, text: string): string {
    if (this.noColor) return text;
    const code = this.colors.get(name);
    if (!code) return text;
    return `${code}${text}${ANSI_RESET}`;
  }

  strip(text: string): string {
    return text.replace(ANSI_STRIP_RE, "");
  }

  definedColors(): string[] {
    return [...this.colors.keys()];
  }

  reset(): void {
    this.colors = new Map(Object.entries(DEFAULT_COLORS));
  }
}
