/**
 * HashRing - 一致性哈希环
 *
 * 实现一致性哈希算法，用于分布式系统中的节点路由。
 * 支持虚拟节点（replicas）以提高均衡性。
 */

export class HashRing {
  private ring: Map<number, string> = new Map();
  private sortedKeys: number[] = [];
  private readonly replicas: number;

  constructor(replicas: number = 100) {
    this.replicas = replicas;
  }

  /** 添加节点 */
  addNode(node: string): void {
    for (let i = 0; i < this.replicas; i++) {
      const hash = this.hash(`${node}:${i}`);
      this.ring.set(hash, node);
    }
    this.updateSortedKeys();
  }

  /** 移除节点 */
  removeNode(node: string): void {
    for (let i = 0; i < this.replicas; i++) {
      const hash = this.hash(`${node}:${i}`);
      this.ring.delete(hash);
    }
    this.updateSortedKeys();
  }

  /** 根据 key 获取对应节点 */
  getNode(key: string): string | null {
    if (this.sortedKeys.length === 0) return null;
    const hash = this.hash(key);
    // 找到第一个大于等于 hash 的虚拟节点
    for (const k of this.sortedKeys) {
      if (hash <= k) return this.ring.get(k)!;
    }
    // 绕环（wrap around）
    return this.ring.get(this.sortedKeys[0])!;
  }

  /** 获取当前节点列表（去重） */
  getNodes(): string[] {
    return Array.from(new Set(this.ring.values()));
  }

  /** 获取虚拟节点数量 */
  getVirtualNodeCount(): number {
    return this.ring.size;
  }

  private updateSortedKeys(): void {
    this.sortedKeys = Array.from(this.ring.keys()).sort((a, b) => a - b);
  }

  private hash(key: string): number {
    let h = 0;
    for (let i = 0; i < key.length; i++) {
      h = Math.imul(31, h) + key.charCodeAt(i);
      h |= 0;
    }
    return h >>> 0;
  }
}
