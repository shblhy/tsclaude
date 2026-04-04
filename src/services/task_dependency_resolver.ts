/**
 * TaskDependencyResolver - 任务依赖解析器
 *
 * 基于拓扑排序解析任务依赖关系，确定执行顺序。
 * 支持循环依赖检测和就绪任务查询。
 */

export class TaskDependencyResolver {
  private tasks = new Map<string, string[]>();

  /** 注册任务及其依赖 */
  addTask(id: string, deps: string[] = []): void {
    this.tasks.set(id, [...deps]);
  }

  /** 解析依赖，返回拓扑排序后的任务列表 */
  resolve(): string[] {
    // Validate all dependencies exist
    for (const [id, deps] of this.tasks) {
      for (const dep of deps) {
        if (!this.tasks.has(dep)) {
          throw new Error(`Task "${id}" depends on unknown task "${dep}" (missing)`);
        }
      }
    }

    const result: string[] = [];
    const visited = new Set<string>();
    const inProgress = new Set<string>();

    const visit = (id: string): void => {
      if (visited.has(id)) return;
      if (inProgress.has(id)) {
        throw new Error(`Circular dependency detected involving task "${id}"`);
      }
      inProgress.add(id);
      for (const dep of this.tasks.get(id) ?? []) {
        visit(dep);
      }
      inProgress.delete(id);
      visited.add(id);
      result.push(id);
    };

    for (const id of this.tasks.keys()) {
      visit(id);
    }

    return result;
  }

  /** 返回当前没有任何未满足依赖的任务 */
  getReadyTasks(): string[] {
    return [...this.tasks.entries()]
      .filter(([, deps]) => deps.length === 0)
      .map(([id]) => id);
  }

  /** 获取已注册任务数量 */
  size(): number {
    return this.tasks.size;
  }
}
