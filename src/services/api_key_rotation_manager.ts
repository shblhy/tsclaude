/**
 * ApiKeyRotationManager - API Key 轮换管理器
 *
 * 管理多个 API Key 的轮询与健康状态，支持失败标记和自动切换。
 * 对应 Claude Code 中多 API Key / 多账户场景的密钥管理逻辑。
 */

export interface ApiKeyEntry {
  key: string;
  label: string;
}

export class ApiKeyRotationManager {
  private entries: ApiKeyEntry[];
  private failed: Set<string> = new Set();
  private index: number = 0;

  constructor(entries: ApiKeyEntry[]) {
    if (entries.length === 0) throw new Error('At least one API key is required');
    this.entries = [...entries];
  }

  /** 当前正在使用的 API key */
  current(): string {
    return this.entries[this.index].key;
  }

  /** 轮换到下一个 key（跳过失败的） */
  rotate(): void {
    const n = this.entries.length;
    for (let i = 1; i <= n; i++) {
      const next = (this.index + i) % n;
      if (!this.failed.has(this.entries[next].key)) {
        this.index = next;
        return;
      }
    }
    // all failed — advance anyway
    this.index = (this.index + 1) % n;
  }

  /** 将指定 key 标记为失败，自动切换到下一个健康 key */
  markFailed(key: string): void {
    this.failed.add(key);
    // if current key just failed, rotate away
    if (this.entries[this.index].key === key) {
      this.rotate();
    }
  }

  /** 恢复指定 key 的健康状态 */
  resetFailed(key: string): void {
    this.failed.delete(key);
  }

  /** 检查指定 key 是否健康 */
  isHealthy(key: string): boolean {
    return !this.failed.has(key);
  }

  /** 是否还有可用 key */
  hasUsableKey(): boolean {
    return this.entries.some(e => !this.failed.has(e.key));
  }

  /** 可用 key 数量 */
  usableCount(): number {
    return this.entries.filter(e => !this.failed.has(e.key)).length;
  }

  /** 返回所有注册的 key 条目 */
  list(): ApiKeyEntry[] {
    return [...this.entries];
  }
}
