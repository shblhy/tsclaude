/**
 * ReplInputLoop - REPL readline 集成输入循环
 *
 * 封装 readline 接口，提供历史记录、多行输入、退出检测
 * 对应 Claude Code 中 REPL 的输入处理核心逻辑
 */

export interface InputLoopOptions {
  prompt?: string;
  historySize?: number;
}

export interface LoopStats {
  historySize: number;
  prompt: string;
}

const EXIT_COMMANDS = new Set(['/exit', '/quit', 'exit', 'quit']);

export class ReplInputLoop {
  private prompt: string;
  private readonly historySize: number;
  private history: string[] = [];

  constructor(options: InputLoopOptions) {
    this.prompt = options.prompt ?? '> ';
    this.historySize = options.historySize ?? 500;
  }

  getPrompt(): string {
    return this.prompt;
  }

  setPrompt(p: string): void {
    this.prompt = p;
  }

  isMultilineInput(line: string): boolean {
    if (!line) return false;
    if (line.endsWith('\\')) return true;
    if (line.startsWith('```')) return true;
    return false;
  }

  addToHistory(input: string): void {
    const trimmed = input.trim();
    if (!trimmed) return;
    // 去重：不追加与最后一条相同的记录
    if (this.history.length > 0 && this.history[this.history.length - 1] === trimmed) return;
    if (this.history.length >= this.historySize) {
      this.history.shift();
    }
    this.history.push(trimmed);
  }

  getHistory(): string[] {
    return [...this.history];
  }

  clearHistory(): void {
    this.history = [];
  }

  assembleMultiline(lines: string[]): string {
    return lines
      .map((l, i) => i < lines.length - 1 && l.endsWith('\\') ? l.slice(0, -1).trimEnd() : l)
      .join(' ');
  }

  isExitCommand(input: string): boolean {
    return EXIT_COMMANDS.has(input.trim().toLowerCase());
  }

  getStats(): LoopStats {
    return {
      historySize: this.history.length,
      prompt: this.prompt,
    };
  }
}
