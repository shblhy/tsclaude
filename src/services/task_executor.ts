/**
 * 第3层：业务逻辑层 - 任务执行器
 *
 * 核心职责：
 * - 执行任务并更新状态
 * - 支持任务取消
 * - 错误处理
 */

import type { TaskManager } from './task_manager.js';

export class TaskExecutor {
  private abortControllers = new Map<string, AbortController>();

  constructor(private readonly manager: TaskManager) {}

  async execute<T>(
    taskId: string,
    fn: (signal: AbortSignal) => Promise<T>
  ): Promise<T | undefined> {
    const task = this.manager.get(taskId);
    if (!task) return undefined;

    const controller = new AbortController();
    this.abortControllers.set(taskId, controller);

    this.manager.updateStatus(taskId, 'running');

    try {
      const result = await fn(controller.signal);

      if (controller.signal.aborted) {
        this.manager.updateStatus(taskId, 'killed');
      } else {
        this.manager.updateStatus(taskId, 'completed');
      }

      return result;
    } catch (error) {
      this.manager.updateStatus(taskId, 'failed');
      throw error;
    } finally {
      this.abortControllers.delete(taskId);
    }
  }

  cancel(taskId: string): boolean {
    const controller = this.abortControllers.get(taskId);
    if (!controller) return false;

    controller.abort();
    return true;
  }

  cancelAll(): void {
    for (const controller of this.abortControllers.values()) {
      controller.abort();
    }
    this.abortControllers.clear();
  }
}
