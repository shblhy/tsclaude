/**
 * WeightedRoundRobin - 加权轮询负载均衡
 *
 * 实现加权轮询算法（Weighted Round Robin）。
 * 权重越高的节点被选中的概率越大，适用于异构节点负载均衡。
 */

export interface WeightedNode {
  id: string;
  weight: number;
}

export class WeightedRoundRobin {
  private nodes: WeightedNode[] = [];
  private currentWeights: Map<string, number> = new Map();

  /** 添加节点 */
  addNode(node: WeightedNode): void {
    if (node.weight <= 0) throw new Error('Weight must be positive');
    this.nodes.push({ ...node });
    this.currentWeights.set(node.id, 0);
  }

  /** 移除节点 */
  removeNode(id: string): void {
    this.nodes = this.nodes.filter(n => n.id !== id);
    this.currentWeights.delete(id);
  }

  /**
   * 选择下一个节点（平滑加权轮询 SWRR）
   * 算法：每次选 currentWeight 最大的节点，然后减去总权重
   */
  next(): string | null {
    if (this.nodes.length === 0) return null;

    const totalWeight = this.nodes.reduce((s, n) => s + n.weight, 0);

    // 所有节点当前权重加上自身权重
    for (const node of this.nodes) {
      const cur = (this.currentWeights.get(node.id) ?? 0) + node.weight;
      this.currentWeights.set(node.id, cur);
    }

    // 选出当前权重最大的节点
    let best = this.nodes[0];
    for (const node of this.nodes) {
      if ((this.currentWeights.get(node.id) ?? 0) > (this.currentWeights.get(best.id) ?? 0)) {
        best = node;
      }
    }

    // 选中的节点减去总权重
    this.currentWeights.set(best.id, (this.currentWeights.get(best.id) ?? 0) - totalWeight);

    return best.id;
  }

  /** 获取节点列表 */
  getNodes(): WeightedNode[] {
    return this.nodes.map(n => ({ ...n }));
  }

  /** 统计 n 次选取的分布 */
  distribution(n: number): Map<string, number> {
    const counts = new Map<string, number>();
    for (let i = 0; i < n; i++) {
      const id = this.next();
      if (id) counts.set(id, (counts.get(id) ?? 0) + 1);
    }
    return counts;
  }
}
