export class ConsistentHash<T> {
  private ring: Map<number, T> = new Map();
  private sortedKeys: number[] = [];
  private virtualNodes: number = 150;
  private nodes: Set<T> = new Set();

  addNode(node: T): void {
    if (this.nodes.has(node)) return;
    this.nodes.add(node);

    for (let i = 0; i < this.virtualNodes; i++) {
      const hash = this.hash(`${String(node)}-vnode-${i}`);
      this.ring.set(hash, node);
    }
    this.sortedKeys = Array.from(this.ring.keys()).sort((a, b) => a - b);
  }

  removeNode(node: T): void {
    if (!this.nodes.has(node)) return;
    this.nodes.delete(node);

    for (let i = 0; i < this.virtualNodes; i++) {
      const hash = this.hash(`${String(node)}-vnode-${i}`);
      this.ring.delete(hash);
    }
    this.sortedKeys = Array.from(this.ring.keys()).sort((a, b) => a - b);
  }

  getNode(key: string): T | null {
    if (this.sortedKeys.length === 0) return null;

    const hash = this.hash(key);
    for (const ringHash of this.sortedKeys) {
      if (hash <= ringHash) {
        return this.ring.get(ringHash)!;
      }
    }
    return this.ring.get(this.sortedKeys[0])!;
  }

  private hash(str: string): number {
    let hash = 0;
    for (let i = 0; i < str.length; i++) {
      hash = (hash * 33 + str.charCodeAt(i)) >>> 0;
    }
    return hash;
  }
}
