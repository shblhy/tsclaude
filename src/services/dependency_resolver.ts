/**
 * DependencyResolver
 *
 * 对应 Claude Code 插件依赖管理能力的拓扑排序实现。
 * 通过 Kahn 算法（BFS）解析模块依赖，检测循环依赖并返回加载顺序。
 */

export class DependencyResolver {
  private readonly registry = new Map<string, string[]>();

  /** 注册模块及其依赖列表 */
  register(name: string, deps: string[]): void {
    this.registry.set(name, deps);
  }

  /** 解析入口点的依赖顺序（拓扑排序） */
  resolve(entries: string[]): string[] {
    // 收集所有需要处理的节点（DFS 收集）
    const visited = new Set<string>();
    const toProcess: string[] = [];

    const collect = (node: string) => {
      if (visited.has(node)) return;
      visited.add(node);
      const deps = this.registry.get(node);
      if (deps === undefined) throw new Error(`Module "${node}" is not registered`);
      for (const dep of deps) collect(dep);
      toProcess.push(node);
    };

    for (const entry of entries) collect(entry);

    // Kahn 算法做拓扑排序
    const inDegree = new Map<string, number>();
    const adjList = new Map<string, string[]>(); // dep -> dependents

    for (const node of toProcess) {
      inDegree.set(node, inDegree.get(node) ?? 0);
      for (const dep of this.registry.get(node)!) {
        if (!toProcess.includes(dep)) continue;
        adjList.set(dep, [...(adjList.get(dep) ?? []), node]);
        inDegree.set(node, (inDegree.get(node) ?? 0) + 1);
      }
    }

    const queue = toProcess.filter(n => (inDegree.get(n) ?? 0) === 0);
    const result: string[] = [];

    while (queue.length > 0) {
      const node = queue.shift()!;
      result.push(node);
      for (const dependent of adjList.get(node) ?? []) {
        const deg = (inDegree.get(dependent) ?? 0) - 1;
        inDegree.set(dependent, deg);
        if (deg === 0) queue.push(dependent);
      }
    }

    if (result.length !== toProcess.length) {
      throw new Error('Circular dependency detected');
    }

    return result;
  }

  /** 检测注册的所有模块中是否存在循环依赖 */
  hasCycle(): boolean {
    try {
      const all = Array.from(this.registry.keys());
      this.resolve(all);
      return false;
    } catch (e) {
      if (e instanceof Error && /circular/i.test(e.message)) return true;
      throw e;
    }
  }
}
