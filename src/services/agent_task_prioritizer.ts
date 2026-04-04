/**
 * AgentTaskPrioritizer - Agent 任务优先级排序器
 *
 * 管理 Agent 待执行任务队列，按优先级高低调度：
 * - Critical > High > Normal > Low
 * - 同优先级按 FIFO 顺序
 */

export enum TaskPriority {
  Low = 0,
  Normal = 1,
  High = 2,
  Critical = 3,
}

export interface AgentTask {
  id: string;
  name: string;
  priority: TaskPriority;
}

interface InternalTask extends AgentTask {
  insertOrder: number;
}

export class AgentTaskPrioritizer {
  private tasks: InternalTask[] = [];
  private insertCounter = 0;

  get size(): number {
    return this.tasks.length;
  }

  add(task: AgentTask): void {
    this.tasks.push({ ...task, insertOrder: this.insertCounter++ });
    this.sort();
  }

  private sort(): void {
    this.tasks.sort((a, b) => {
      if (b.priority !== a.priority) return b.priority - a.priority;
      return a.insertOrder - b.insertOrder;
    });
  }

  poll(): AgentTask | null {
    if (this.tasks.length === 0) return null;
    const { insertOrder: _, ...task } = this.tasks.shift()!;
    return task;
  }

  peek(): AgentTask | null {
    if (this.tasks.length === 0) return null;
    const { insertOrder: _, ...task } = this.tasks[0];
    return task;
  }

  setPriority(id: string, priority: TaskPriority): void {
    const task = this.tasks.find(t => t.id === id);
    if (task) {
      task.priority = priority;
      this.sort();
    }
  }

  remove(id: string): void {
    this.tasks = this.tasks.filter(t => t.id !== id);
  }

  clear(): void {
    this.tasks = [];
  }
}
