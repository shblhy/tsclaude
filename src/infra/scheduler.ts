/**
 * 第1层：基础设施层 - Scheduler
 *
 * 核心职责：
 * - 定时任务调度
 * - 支持延迟执行和周期执行
 */

export interface ScheduleOptions {
  delayMs?: number;
  intervalMs?: number;
}

interface ScheduledTask {
  id: string;
  fn: () => Promise<void>;
  timer?: ReturnType<typeof setTimeout>;
  interval?: ReturnType<typeof setInterval>;
}

export class Scheduler {
  private tasks = new Map<string, ScheduledTask>();

  schedule(id: string, fn: () => Promise<void>, options: ScheduleOptions = {}): void {
    this.cancel(id);

    const task: ScheduledTask = { id, fn };

    if (options.intervalMs !== undefined) {
      task.interval = setInterval(() => {
        void fn();
      }, options.intervalMs);
    } else if (options.delayMs !== undefined) {
      task.timer = setTimeout(() => {
        void fn();
        this.tasks.delete(id);
      }, options.delayMs);
    }

    this.tasks.set(id, task);
  }

  cancel(id: string): boolean {
    const task = this.tasks.get(id);
    if (!task) return false;

    if (task.timer) clearTimeout(task.timer);
    if (task.interval) clearInterval(task.interval);

    this.tasks.delete(id);
    return true;
  }

  stop(): void {
    for (const task of this.tasks.values()) {
      if (task.timer) clearTimeout(task.timer);
      if (task.interval) clearInterval(task.interval);
    }
    this.tasks.clear();
  }
}
