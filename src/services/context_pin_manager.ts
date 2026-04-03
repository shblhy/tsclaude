/**
 * ContextPinManager - 上下文固定项管理器
 *
 * 管理不应被压缩/裁剪的"固定"上下文内容（如 CLAUDE.md、规则、系统提示词片段）。
 * 对应 Claude Code 中上下文压缩时保护高优先级内容不被移除的机制。
 */

export interface PinnedItem {
  id: string;
  label: string;
  content: string;
  priority: number; // higher = kept first
}

export class ContextPinManager {
  private pins: Map<string, PinnedItem> = new Map();

  /** 添加或更新固定项 */
  pin(item: PinnedItem): void {
    this.pins.set(item.id, item);
  }

  /** 移除固定项 */
  unpin(id: string): void {
    this.pins.delete(id);
  }

  /** 获取单个固定项 */
  get(id: string): PinnedItem | undefined {
    return this.pins.get(id);
  }

  /** 判断是否存在 */
  has(id: string): boolean {
    return this.pins.has(id);
  }

  /** 固定项数量 */
  count(): number {
    return this.pins.size;
  }

  /** 按优先级降序返回所有固定项 */
  all(): PinnedItem[] {
    return Array.from(this.pins.values())
      .sort((a, b) => b.priority - a.priority);
  }

  /** 按优先级顺序合并所有内容为单个字符串 */
  combinedContent(separator: string = '\n\n'): string {
    return this.all().map(p => p.content).join(separator);
  }

  /** 估算所有固定项的 token 总数（字符数 / 4）*/
  totalTokens(): number {
    let total = 0;
    for (const item of this.pins.values()) {
      total += Math.ceil(item.content.length / 4);
    }
    return total;
  }

  /** 清除所有固定项 */
  clear(): void {
    this.pins.clear();
  }
}
