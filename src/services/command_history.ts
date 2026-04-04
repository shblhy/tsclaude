/**
 * CommandHistory - 命令历史
 *
 * 类似 shell 历史记录，支持前后导航和去重。
 */
export class CommandHistory {
  private entries: string[] = [];
  private cursor = -1;
  private maxSize: number;

  constructor(maxSize = 1000) {
    this.maxSize = maxSize;
  }

  push(command: string): void {
    if (this.entries.length > 0 && this.entries[this.entries.length - 1] === command) {
      this.cursor = -1;
      return;
    }
    this.entries.push(command);
    if (this.entries.length > this.maxSize) {
      this.entries.shift();
    }
    this.cursor = -1;
  }

  prev(): string | undefined {
    if (this.entries.length === 0) return undefined;
    if (this.cursor === -1) {
      this.cursor = this.entries.length - 1;
    } else if (this.cursor > 0) {
      this.cursor--;
    }
    return this.entries[this.cursor];
  }

  next(): string | undefined {
    if (this.cursor === -1 || this.cursor >= this.entries.length - 1) {
      this.cursor = -1;
      return undefined;
    }
    this.cursor++;
    return this.entries[this.cursor];
  }

  size(): number {
    return this.entries.length;
  }

  toArray(): string[] {
    return [...this.entries];
  }
}
