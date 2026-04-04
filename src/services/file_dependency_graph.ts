/**
 * FileDependencyGraph - 文件依赖图构建器
 *
 * 用于分析代码库中文件间的依赖关系，支持：
 * - 正向/反向依赖查询
 * - 循环依赖检测
 * - 拓扑排序
 * - 传递依赖分析
 */

export class FileDependencyGraph {
  /** file -> set of files it depends on */
  private deps: Map<string, Set<string>> = new Map();
  /** file -> set of files that depend on it */
  private reverseDeps: Map<string, Set<string>> = new Map();
  private _edgeCount = 0;

  get nodeCount(): number {
    return this.deps.size;
  }

  get edgeCount(): number {
    return this._edgeCount;
  }

  addFile(file: string): void {
    if (!this.deps.has(file)) {
      this.deps.set(file, new Set());
      this.reverseDeps.set(file, new Set());
    }
  }

  addDependency(from: string, to: string): void {
    this.addFile(from);
    this.addFile(to);
    if (!this.deps.get(from)!.has(to)) {
      this.deps.get(from)!.add(to);
      this.reverseDeps.get(to)!.add(from);
      this._edgeCount++;
    }
  }

  getDependencies(file: string): string[] {
    return Array.from(this.deps.get(file) ?? []);
  }

  getDependents(file: string): string[] {
    return Array.from(this.reverseDeps.get(file) ?? []);
  }

  hasCycle(): boolean {
    const visited = new Set<string>();
    const inStack = new Set<string>();

    const dfs = (node: string): boolean => {
      visited.add(node);
      inStack.add(node);
      for (const dep of this.deps.get(node) ?? []) {
        if (!visited.has(dep)) {
          if (dfs(dep)) return true;
        } else if (inStack.has(dep)) {
          return true;
        }
      }
      inStack.delete(node);
      return false;
    };

    for (const node of this.deps.keys()) {
      if (!visited.has(node)) {
        if (dfs(node)) return true;
      }
    }
    return false;
  }

  topologicalSort(): string[] | null {
    if (this.hasCycle()) return null;

    // inDegree = number of dependencies (edges from this node to others)
    const remainingDeps = new Map<string, Set<string>>();
    for (const [node, deps] of this.deps) {
      remainingDeps.set(node, new Set(deps));
    }

    const queue: string[] = [];
    for (const [node, deps] of remainingDeps) {
      if (deps.size === 0) queue.push(node);
    }

    const result: string[] = [];
    while (queue.length > 0) {
      const node = queue.shift()!;
      result.push(node);
      // For each node that depends on 'node', remove 'node' from their deps
      for (const dependent of this.reverseDeps.get(node) ?? []) {
        const depSet = remainingDeps.get(dependent)!;
        depSet.delete(node);
        if (depSet.size === 0) queue.push(dependent);
      }
    }

    return result;
  }

  getTransitiveDependencies(file: string): Set<string> {
    const result = new Set<string>();
    const visit = (node: string): void => {
      for (const dep of this.deps.get(node) ?? []) {
        if (!result.has(dep)) {
          result.add(dep);
          visit(dep);
        }
      }
    };
    visit(file);
    return result;
  }

  getIsolatedFiles(): string[] {
    const isolated: string[] = [];
    for (const [file, deps] of this.deps) {
      const hasDeps = deps.size > 0;
      const hasDependents = (this.reverseDeps.get(file)?.size ?? 0) > 0;
      if (!hasDeps && !hasDependents) {
        isolated.push(file);
      }
    }
    return isolated;
  }
}
