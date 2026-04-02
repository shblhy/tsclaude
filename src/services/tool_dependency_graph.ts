/**
 * 工具依赖图
 *
 * 分析工具间的依赖关系，检测循环依赖，拓扑排序。
 * 功能：
 * - addNode / removeNode 管理节点
 * - addDependency(from, to) 添加依赖（from 依赖 to）
 * - getDependencies(node) 获取节点的直接依赖
 * - getDependents(node) 获取依赖该节点的节点（反向）
 * - hasCycle() 检测循环依赖
 * - topologicalSort() 拓扑排序（有环返回 null）
 */

/** 依赖节点 */
export interface DependencyNode {
  /** 节点名称 */
  name: string;
  /** 直接依赖的节点列表 */
  dependencies: string[];
}

/**
 * 工具依赖图
 */
export class ToolDependencyGraph {
  /** 邻接表：节点 → 依赖列表 */
  private graph = new Map<string, Set<string>>();

  /**
   * 添加节点
   */
  addNode(name: string): void {
    if (!this.graph.has(name)) {
      this.graph.set(name, new Set());
    }
  }

  /**
   * 移除节点及相关依赖
   */
  removeNode(name: string): void {
    this.graph.delete(name);
    // 清除其他节点对该节点的依赖
    for (const deps of this.graph.values()) {
      deps.delete(name);
    }
  }

  /**
   * 添加依赖（from 依赖 to）
   */
  addDependency(from: string, to: string): void {
    this.addNode(from);
    this.addNode(to);
    this.graph.get(from)!.add(to);
  }

  /**
   * 获取节点的直接依赖
   */
  getDependencies(name: string): string[] {
    return [...(this.graph.get(name) ?? [])];
  }

  /**
   * 获取依赖该节点的节点（反向依赖）
   */
  getDependents(name: string): string[] {
    const dependents: string[] = [];
    for (const [node, deps] of this.graph.entries()) {
      if (deps.has(name)) {
        dependents.push(node);
      }
    }
    return dependents;
  }

  /**
   * 获取所有节点
   */
  getNodes(): string[] {
    return [...this.graph.keys()];
  }

  /**
   * 检测是否有循环依赖（DFS）
   */
  hasCycle(): boolean {
    const visited = new Set<string>();
    const recStack = new Set<string>();

    const dfs = (node: string): boolean => {
      visited.add(node);
      recStack.add(node);

      const deps = this.graph.get(node) ?? new Set();
      for (const dep of deps) {
        if (!visited.has(dep)) {
          if (dfs(dep)) return true;
        } else if (recStack.has(dep)) {
          return true; // 发现环
        }
      }

      recStack.delete(node);
      return false;
    };

    for (const node of this.graph.keys()) {
      if (!visited.has(node)) {
        if (dfs(node)) return true;
      }
    }

    return false;
  }

  /**
   * 拓扑排序（Kahn 算法）
   * 返回排序后的节点列表，有环时返回 null
   *
   * 注意：图的语义是 "from 依赖 to"，所以 from 的入度 = 它依赖的节点数
   */
  topologicalSort(): string[] | null {
    // 计算入度（from 依赖 to，所以 from 的入度增加）
    const inDegree = new Map<string, number>();
    for (const node of this.graph.keys()) {
      inDegree.set(node, 0);
    }
    for (const [from, deps] of this.graph.entries()) {
      inDegree.set(from, deps.size);
    }

    // 入度为 0 的节点入队（无依赖的节点）
    const queue: string[] = [];
    for (const [node, degree] of inDegree.entries()) {
      if (degree === 0) {
        queue.push(node);
      }
    }

    const result: string[] = [];
    while (queue.length > 0) {
      const node = queue.shift()!;
      result.push(node);

      // 找到所有依赖当前节点的节点，减少它们的入度
      for (const [from, deps] of this.graph.entries()) {
        if (deps.has(node)) {
          const newDegree = (inDegree.get(from) ?? 0) - 1;
          inDegree.set(from, newDegree);
          if (newDegree === 0) {
            queue.push(from);
          }
        }
      }
    }

    // 如果结果数量不等于节点数，说明有环
    if (result.length !== this.graph.size) {
      return null;
    }

    return result;
  }
}
