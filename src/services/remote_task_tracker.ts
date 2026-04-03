interface TaskConfig {
  prompt: string;
  model?: string;
  maxTurns?: number;
}

type TaskStatus = 'running' | 'complete' | 'cancelled';

interface TaskRecord {
  config: TaskConfig;
  status: TaskStatus;
  startedAt: number;
}

export class RemoteTaskTracker {
  private tasks = new Map<string, TaskRecord>();

  register(taskId: string, config: TaskConfig): void {
    this.tasks.set(taskId, { config, status: 'running', startedAt: Date.now() });
  }

  isRunning(taskId: string): boolean {
    return this.tasks.get(taskId)?.status === 'running';
  }

  isCancelled(taskId: string): boolean {
    return this.tasks.get(taskId)?.status === 'cancelled';
  }

  complete(taskId: string): void {
    const task = this.tasks.get(taskId);
    if (task) task.status = 'complete';
  }

  cancel(taskId: string): void {
    const task = this.tasks.get(taskId);
    if (task) task.status = 'cancelled';
  }

  getCount(): number {
    let count = 0;
    for (const task of this.tasks.values()) {
      if (task.status === 'running') count++;
    }
    return count;
  }

  getTaskInfo(taskId: string): TaskConfig | null {
    const task = this.tasks.get(taskId);
    return task ? task.config : null;
  }
}
