/**
 * TaskScheduler - 任务调度器
 *
 * 支持优先级排序和依赖关系的同步任务调度。
 */
export interface TaskOptions {
  priority?: number;
  dependsOn?: string[];
}

interface Task {
  id: string;
  fn: () => void;
  priority: number;
  dependsOn: string[];
}

export class TaskScheduler {
  private tasks: Map<string, Task> = new Map();
  private counter = 0;

  schedule(fn: () => void, options: TaskOptions = {}): string {
    const id = `task-${++this.counter}`;
    this.tasks.set(id, {
      id,
      fn,
      priority: options.priority ?? 0,
      dependsOn: options.dependsOn ?? [],
    });
    return id;
  }

  flush(): void {
    const resolved = new Set<string>();
    const sorted = this.topologicalSort();
    for (const task of sorted) {
      task.fn();
      resolved.add(task.id);
    }
    this.tasks.clear();
  }

  pendingCount(): number {
    return this.tasks.size;
  }

  clear(): void {
    this.tasks.clear();
  }

  private topologicalSort(): Task[] {
    const inDegree = new Map<string, number>();
    const dependents = new Map<string, string[]>();

    for (const task of this.tasks.values()) {
      if (!inDegree.has(task.id)) inDegree.set(task.id, 0);
      for (const dep of task.dependsOn) {
        inDegree.set(task.id, (inDegree.get(task.id) ?? 0) + 1);
        if (!dependents.has(dep)) dependents.set(dep, []);
        dependents.get(dep)!.push(task.id);
      }
    }

    const ready: Task[] = [];
    for (const task of this.tasks.values()) {
      if ((inDegree.get(task.id) ?? 0) === 0) {
        ready.push(task);
      }
    }

    const result: Task[] = [];
    ready.sort((a, b) => b.priority - a.priority);

    const queue = [...ready];
    while (queue.length > 0) {
      queue.sort((a, b) => b.priority - a.priority);
      const task = queue.shift()!;
      result.push(task);
      for (const depId of dependents.get(task.id) ?? []) {
        const deg = (inDegree.get(depId) ?? 1) - 1;
        inDegree.set(depId, deg);
        if (deg === 0) {
          queue.push(this.tasks.get(depId)!);
        }
      }
    }

    return result;
  }
}
