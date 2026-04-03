/**
 * GraphTraversal
 *
 * 对应 Claude Code 依赖分析能力的图遍历实现。
 * 提供有向图的 BFS、DFS、路径检测和最短路径查找。
 */

export class Graph<T> {
  private readonly adjacency = new Map<T, T[]>();

  addNode(node: T): void {
    if (!this.adjacency.has(node)) {
      this.adjacency.set(node, []);
    }
  }

  addEdge(from: T, to: T): void {
    this.addNode(from);
    this.addNode(to);
    this.adjacency.get(from)!.push(to);
  }

  addUndirectedEdge(a: T, b: T): void {
    this.addEdge(a, b);
    this.addEdge(b, a);
  }

  getNeighbors(node: T): T[] {
    return this.adjacency.get(node) ?? [];
  }

  get nodes(): Map<T, T[]> {
    return this.adjacency;
  }

  /** 广度优先遍历 */
  bfs(start: T): T[] {
    const visited = new Set<T>();
    const queue: T[] = [start];
    const result: T[] = [];
    visited.add(start);
    while (queue.length > 0) {
      const node = queue.shift()!;
      result.push(node);
      for (const neighbor of this.getNeighbors(node)) {
        if (!visited.has(neighbor)) {
          visited.add(neighbor);
          queue.push(neighbor);
        }
      }
    }
    return result;
  }

  /** 深度优先遍历 */
  dfs(start: T): T[] {
    const visited = new Set<T>();
    const result: T[] = [];
    const dfsHelper = (node: T) => {
      visited.add(node);
      result.push(node);
      for (const neighbor of this.getNeighbors(node)) {
        if (!visited.has(neighbor)) dfsHelper(neighbor);
      }
    };
    dfsHelper(start);
    return result;
  }

  /** 检测从 start 到 end 是否存在路径 */
  hasPath(start: T, end: T): boolean {
    return this.bfs(start).includes(end);
  }

  /** 使用 BFS 查找最短路径 */
  shortestPath(start: T, end: T): T[] | null {
    if (!this.adjacency.has(start)) return null;
    const visited = new Set<T>();
    const prev = new Map<T, T | null>();
    const queue: T[] = [start];
    visited.add(start);
    prev.set(start, null);

    while (queue.length > 0) {
      const node = queue.shift()!;
      if (node === end) {
        // 回溯路径
        const path: T[] = [];
        let cur: T | null = end;
        while (cur !== null) {
          path.unshift(cur);
          cur = prev.get(cur) ?? null;
        }
        return path;
      }
      for (const neighbor of this.getNeighbors(node)) {
        if (!visited.has(neighbor)) {
          visited.add(neighbor);
          prev.set(neighbor, node);
          queue.push(neighbor);
        }
      }
    }
    return null;
  }
}
