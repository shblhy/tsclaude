/**
 * CommandHistoryStore - 命令历史存储
 *
 * 存储和管理用户执行过的命令历史，
 * 支持搜索、最大容量限制、查询最近命令等。
 */
export class CommandHistoryStore {
  private history: string[] = [];
  private maxSize: number;

  constructor(maxSize: number = Infinity) {
    this.maxSize = maxSize;
  }

  push(command: string): void {
    this.history.push(command);
    if (this.history.length > this.maxSize) {
      this.history.shift();
    }
  }

  getLast(): string | undefined {
    return this.history[this.history.length - 1];
  }

  getAll(): string[] {
    return [...this.history];
  }

  size(): number {
    return this.history.length;
  }

  search(query: string): string[] {
    const lower = query.toLowerCase();
    return this.history.filter(cmd => cmd.toLowerCase().includes(lower));
  }

  clear(): void {
    this.history = [];
  }
}
