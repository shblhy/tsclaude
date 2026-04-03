/**
 * 第3层：业务逻辑层 - 后台任务运行器
 *
 * 核心职责：
 * - 在后台执行异步任务
 * - 跟踪任务状态
 * - 获取任务结果
 */

import { randomBytes } from 'crypto';

export type Task = () => Promise<any>;
export type TaskStatus = 'running' | 'completed' | 'failed';

interface TaskInfo {
  id: string;
  status: TaskStatus;
  result?: any;
  error?: Error;
  promise: Promise<any>;
}

export class BackgroundTaskRunner {
  private tasks = new Map<string, TaskInfo>();

  run(task: Task): string {
    const id = `task_${randomBytes(6).toString('hex')}`;
    const promise = task()
      .then(result => {
        const info = this.tasks.get(id);
        if (info) {
          info.status = 'completed';
          info.result = result;
        }
        return result;
      })
      .catch(error => {
        const info = this.tasks.get(id);
        if (info) {
          info.status = 'failed';
          info.error = error;
        }
        throw error;
      });

    this.tasks.set(id, { id, status: 'running', promise });
    return id;
  }

  getStatus(id: string): TaskStatus | undefined {
    return this.tasks.get(id)?.status;
  }

  getResult(id: string): any {
    return this.tasks.get(id)?.result;
  }

  async wait(id: string): Promise<any> {
    const task = this.tasks.get(id);
    if (!task) throw new Error(`Task not found: ${id}`);
    return task.promise;
  }

  listRunning(): string[] {
    return Array.from(this.tasks.values())
      .filter(t => t.status === 'running')
      .map(t => t.id);
  }
}
