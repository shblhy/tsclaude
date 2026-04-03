/**
 * 第3层：业务逻辑层 - 任务调度器
 *
 * 核心职责：
 * - 任务队列管理
 * - 并发控制
 * - 优先级调度
 */

import { TaskQueue } from '../infra/task_queue.js';
import type { TaskOptions } from '../infra/task_queue.js';

export interface SchedulerOptions {
  concurrency?: number;
}

export class TaskScheduler {
  private queue: TaskQueue;
  private results = new Map<string, Promise<any>>();

  constructor(options: SchedulerOptions = {}) {
    this.queue = new TaskQueue({
      concurrency: options.concurrency ?? 1,
    });
  }

  async schedule<T>(
    fn: () => Promise<T>,
    options?: TaskOptions
  ): Promise<string> {
    const id = `task_${Date.now()}_${Math.random().toString(36).slice(2, 9)}`;
    const promise = this.queue.add(fn, options);
    this.results.set(id, promise);
    return id;
  }

  async wait<T>(id: string): Promise<T | undefined> {
    const promise = this.results.get(id);
    if (!promise) return undefined;

    try {
      return await promise;
    } finally {
      this.results.delete(id);
    }
  }

  cancel(id: string): boolean {
    const promise = this.results.get(id);
    if (!promise) return false;

    this.results.delete(id);
    return true;
  }

  async drain(): Promise<void> {
    await this.queue.drain();
  }

  get pending(): number {
    return this.queue.size;
  }

  get running(): number {
    return this.queue.running;
  }
}
