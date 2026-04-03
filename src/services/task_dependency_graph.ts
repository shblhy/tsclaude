/**
 * TaskDependencyGraph - 任务依赖图
 *
 * 使用有向无环图（DAG）表示任务之间的依赖关系。
 * 支持：
 * - 添加任务和依赖关系
 * - 拓扑排序（Kahn 算法）
 * - 环形依赖检测
 * - 获取当前可执行任务（依赖已全部完成的任务）
 */

export class TaskDependencyGraph {
  /** task → 它依赖的任务集合（它需要等待的前置任务） */
  private deps: Map<string, Set<string>> = new Map();
  /** task → 依赖它的任务集合（它的后继） */
  private dependents: Map<string, Set<string>> = new Map();

  /** 添加任务（无依赖） */
  addTask(id: string): void {
    if (!this.deps.has(id)) {
      this.deps.set(id, new Set());
      this.dependents.set(id, new Set());
    }
  }

  /** 是否存在指定任务 */
  hasTask(id: string): boolean {
    return this.deps.has(id);
  }

  /**
   * 添加依赖关系：task 依赖 dep（dep 必须在 task 之前完成）
   * @param task 依赖方
   * @param dep  被依赖方
   */
  addDependency(task: string, dep: string): void {
    this.addTask(task);
    this.addTask(dep);
    this.deps.get(task)!.add(dep);
    this.dependents.get(dep)!.add(task);
  }

  /** 获取任务的所有直接依赖 */
  getDependencies(id: string): string[] {
    return Array.from(this.deps.get(id) ?? []);
  }

  /**
   * 拓扑排序（Kahn 算法）
   * @throws 当存在循环依赖时抛出错误
   */
  topologicalSort(): string[] {
    // 计算每个节点的入度
    const inDegree = new Map<string, number>();
    for (const [task, taskDeps] of this.deps) {
      if (!inDegree.has(task)) inDegree.set(task, 0);
      for (const dep of taskDeps) {
        if (!inDegree.has(dep)) inDegree.set(dep, 0);
        inDegree.set(task, (inDegree.get(task) ?? 0) + 1);
      }
    }

    // 重新计算（deps Map 已包含所有节点）
    const degree = new Map<string, number>();
    for (const task of this.deps.keys()) {
      degree.set(task, this.deps.get(task)!.size);
    }

    const queue: string[] = [];
    for (const [task, d] of degree) {
      if (d === 0) queue.push(task);
    }
    queue.sort(); // 保证稳定性

    const result: string[] = [];
    const remaining = new Map(degree);

    while (queue.length > 0) {
      const task = queue.shift()!;
      result.push(task);
      for (const dependent of (this.dependents.get(task) ?? [])) {
        const newDeg = (remaining.get(dependent) ?? 1) - 1;
        remaining.set(dependent, newDeg);
        if (newDeg === 0) {
          queue.push(dependent);
          queue.sort();
        }
      }
    }

    if (result.length !== this.deps.size) {
      throw new Error('Cycle detected in task dependency graph');
    }

    return result;
  }

  /** 检测图中是否存在循环依赖 */
  hasCycle(): boolean {
    try {
      this.topologicalSort();
      return false;
    } catch {
      return true;
    }
  }

  /**
   * 获取当前可执行的任务（所有依赖都已完成）
   * @param completed 已完成的任务集合
   */
  getReadyTasks(completed: Set<string>): string[] {
    const ready: string[] = [];
    for (const [task, taskDeps] of this.deps) {
      if (completed.has(task)) continue;
      const allDepsCompleted = [...taskDeps].every((dep) => completed.has(dep));
      if (allDepsCompleted) {
        ready.push(task);
      }
    }
    return ready;
  }
}
