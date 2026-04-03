/**
 * GraphBfsDfs - 图的 BFS 和 DFS 遍历
 *
 * 提供广度优先搜索（BFS）和深度优先搜索（DFS）算法。
 * 支持有向图和无向图，可用于连通性分析、最短路径、拓扑排序等。
 */

export type AdjacencyList = Map<string, string[]>;

/** 广度优先搜索（BFS） */
export function bfs(graph: AdjacencyList, start: string): string[] {
  const visited = new Set<string>();
  const order: string[] = [];
  const queue: string[] = [start];
  visited.add(start);

  while (queue.length > 0) {
    const node = queue.shift()!;
    order.push(node);

    for (const neighbor of graph.get(node) ?? []) {
      if (!visited.has(neighbor)) {
        visited.add(neighbor);
        queue.push(neighbor);
      }
    }
  }
  return order;
}

/** 深度优先搜索（DFS，迭代版本） */
export function dfs(graph: AdjacencyList, start: string): string[] {
  const visited = new Set<string>();
  const order: string[] = [];
  const stack: string[] = [start];

  while (stack.length > 0) {
    const node = stack.pop()!;
    if (visited.has(node)) continue;
    visited.add(node);
    order.push(node);

    // 反向压栈以保持字典序
    const neighbors = [...(graph.get(node) ?? [])].reverse();
    for (const neighbor of neighbors) {
      if (!visited.has(neighbor)) stack.push(neighbor);
    }
  }
  return order;
}

/** 检查两节点是否连通 */
export function isConnected(graph: AdjacencyList, from: string, to: string): boolean {
  return bfs(graph, from).includes(to);
}

/** 检测是否有环（适用于无向图） */
export function hasCycle(graph: AdjacencyList): boolean {
  const visited = new Set<string>();

  const dfsCheck = (node: string, parent: string | null): boolean => {
    visited.add(node);
    for (const neighbor of graph.get(node) ?? []) {
      if (!visited.has(neighbor)) {
        if (dfsCheck(neighbor, node)) return true;
      } else if (neighbor !== parent) {
        return true;
      }
    }
    return false;
  };

  for (const node of graph.keys()) {
    if (!visited.has(node)) {
      if (dfsCheck(node, null)) return true;
    }
  }
  return false;
}

/** 获取所有连通分量 */
export function connectedComponents(graph: AdjacencyList): string[][] {
  const visited = new Set<string>();
  const components: string[][] = [];

  for (const node of graph.keys()) {
    if (!visited.has(node)) {
      const component = bfs(graph, node);
      component.forEach(n => visited.add(n));
      components.push(component);
    }
  }
  return components;
}
