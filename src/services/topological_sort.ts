/**
 * TopologicalSort - 拓扑排序
 *
 * 有向无环图（DAG）的拓扑排序，用于任务依赖解析。
 * 同时检测循环依赖。支持 Kahn 算法（BFS）。
 */

export interface TopoResult {
  sorted: string[];
  hasCycle: boolean;
  cycle?: string[]; // 环中的节点（如果有）
}

export class TopologicalSort {
  private graph = new Map<string, Set<string>>();
  private inDegree = new Map<string, number>();

  /** 添加节点 */
  addNode(node: string): void {
    if (!this.graph.has(node)) {
      this.graph.set(node, new Set());
      this.inDegree.set(node, 0);
    }
  }

  /** 添加有向边 from -> to（to 依赖于 from 之后才能运行） */
  addEdge(from: string, to: string): void {
    this.addNode(from);
    this.addNode(to);
    if (!this.graph.get(from)!.has(to)) {
      this.graph.get(from)!.add(to);
      this.inDegree.set(to, (this.inDegree.get(to) ?? 0) + 1);
    }
  }

  /** 执行拓扑排序（Kahn 算法） */
  sort(): TopoResult {
    const inDeg = new Map(this.inDegree);
    const queue: string[] = [];
    const sorted: string[] = [];

    // 所有入度为 0 的节点入队
    for (const [node, deg] of inDeg) {
      if (deg === 0) queue.push(node);
    }

    while (queue.length > 0) {
      const node = queue.shift()!;
      sorted.push(node);
      for (const neighbor of this.graph.get(node) ?? []) {
        const newDeg = (inDeg.get(neighbor) ?? 0) - 1;
        inDeg.set(neighbor, newDeg);
        if (newDeg === 0) queue.push(neighbor);
      }
    }

    const hasCycle = sorted.length !== this.graph.size;
    return { sorted, hasCycle };
  }

  /** 获取节点的所有依赖（递归） */
  getDependencies(node: string): string[] {
    const result = new Set<string>();
    const visit = (n: string) => {
      for (const [from, tos] of this.graph) {
        if (tos.has(n) && !result.has(from)) {
          result.add(from);
          visit(from);
        }
      }
    };
    visit(node);
    return Array.from(result);
  }
}
