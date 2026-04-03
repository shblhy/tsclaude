/**
 * CommandHistoryManager - 命令历史管理器
 *
 * 管理 CLI 命令历史记录，支持：
 * - 有限容量的 FIFO 存储（超出自动淘汰最旧记录）
 * - 键盘导航（navigateUp / navigateDown）
 * - 关键词搜索
 */

export class CommandHistoryManager {
  private history: string[] = [];
  private capacity: number;
  /** 当前导航游标，-1 表示未进入导航模式 */
  private cursor = -1;

  constructor(capacity: number) {
    this.capacity = capacity;
  }

  /** 添加命令到历史，超容量时淘汰最旧记录 */
  push(command: string): void {
    if (command.trim() === "") return;
    this.history.push(command);
    if (this.history.length > this.capacity) {
      this.history.shift();
    }
    // 重置导航游标
    this.cursor = -1;
  }

  /** 返回所有历史命令（从最旧到最新） */
  getAll(): string[] {
    return [...this.history];
  }

  /** 返回最新一条命令 */
  getLast(): string | undefined {
    return this.history[this.history.length - 1];
  }

  /** 返回历史记录数量 */
  size(): number {
    return this.history.length;
  }

  /**
   * 向前（旧）导航，返回当前游标指向的命令。
   * 游标从末尾开始向前移动。
   */
  navigateUp(): string | undefined {
    if (this.history.length === 0) return undefined;
    if (this.cursor === -1) {
      this.cursor = this.history.length - 1;
    } else if (this.cursor > 0) {
      this.cursor--;
    }
    return this.history[this.cursor];
  }

  /**
   * 向后（新）导航，返回当前游标指向的命令。
   * 游标到达末尾后返回 undefined 并重置。
   */
  navigateDown(): string | undefined {
    if (this.cursor === -1) return undefined;
    if (this.cursor < this.history.length - 1) {
      this.cursor++;
      return this.history[this.cursor];
    }
    // 已到达最新，重置游标
    this.cursor = -1;
    return undefined;
  }

  /** 搜索包含 query 的历史命令（从旧到新） */
  search(query: string): string[] {
    const lower = query.toLowerCase();
    return this.history.filter((cmd) => cmd.toLowerCase().includes(lower));
  }

  /** 清空历史 */
  clear(): void {
    this.history = [];
    this.cursor = -1;
  }
}
