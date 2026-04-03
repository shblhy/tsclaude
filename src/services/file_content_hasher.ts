/**
 * 第3层：业务逻辑层 - 文件内容哈希器
 *
 * 计算文件内容的 SHA-256 哈希，用于追踪文件是否在两次操作之间发生变化。
 * 对应 Claude Code 中 fileStateCache.ts 的哈希比较逻辑。
 */
import { createHash } from 'node:crypto';

export class FileContentHasher {
  private readonly store = new Map<string, string>();

  /** 计算字符串内容的 SHA-256 十六进制哈希 */
  hashContent(content: string): string {
    return createHash('sha256').update(content, 'utf8').digest('hex');
  }

  /** 计算 Buffer 的 SHA-256 十六进制哈希 */
  hashBuffer(buf: Buffer): string {
    return createHash('sha256').update(buf).digest('hex');
  }

  /** 返回哈希的前 n 个字符（默认 16） */
  shortHash(content: string, n: number = 16): string {
    return this.hashContent(content).slice(0, n);
  }

  /** 记录路径对应的内容哈希 */
  record(path: string, content: string): void {
    this.store.set(path, this.hashContent(content));
  }

  /**
   * 检查路径的内容是否相对于记录值发生了变化。
   * 若路径未记录，返回 true（视为变化）。
   */
  hasChanged(path: string, content: string): boolean {
    const stored = this.store.get(path);
    if (stored === undefined) return true;
    return stored !== this.hashContent(content);
  }

  /** 删除路径的记录 */
  remove(path: string): void {
    this.store.delete(path);
  }

  /** 清除所有记录 */
  clear(): void {
    this.store.clear();
  }

  /** 当前记录的路径数量 */
  get size(): number {
    return this.store.size;
  }
}
