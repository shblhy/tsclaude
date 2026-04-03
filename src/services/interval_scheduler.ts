/**
 * IntervalScheduler - 定时任务调度器
 *
 * 支持：
 * - 注册命名定时任务
 * - 启动 / 停止单个任务
 * - 立即执行一次
 * - 查询任务状态
 */

export interface ScheduledTask {
  name: string;
  intervalMs: number;
  handler: () => void;
}

export type TaskStatus = "idle" | "running" | "stopped";

export class IntervalScheduler {
  private timers = new Map<string, ReturnType<typeof setInterval>>();
  private tasks = new Map<string, ScheduledTask>();
  private statuses = new Map<string, TaskStatus>();

  /** 注册一个定时任务（不立即启动） */
  register(task: ScheduledTask): void {
    this.tasks.set(task.name, task);
    this.statuses.set(task.name, "idle");
  }

  /** 启动任务 */
  start(name: string): void {
    const task = this.tasks.get(name);
    if (!task) throw new Error(`Task "${name}" not found`);
    if (this.timers.has(name)) return; // 已在运行
    const timer = setInterval(task.handler, task.intervalMs);
    this.timers.set(name, timer);
    this.statuses.set(name, "running");
  }

  /** 停止任务 */
  stop(name: string): void {
    const timer = this.timers.get(name);
    if (timer !== undefined) {
      clearInterval(timer);
      this.timers.delete(name);
    }
    if (this.tasks.has(name)) {
      this.statuses.set(name, "stopped");
    }
  }

  /** 立即执行一次任务（不影响定时器状态） */
  runNow(name: string): void {
    const task = this.tasks.get(name);
    if (!task) throw new Error(`Task "${name}" not found`);
    task.handler();
  }

  /** 查询任务状态 */
  getStatus(name: string): TaskStatus {
    return this.statuses.get(name) ?? "idle";
  }

  /** 获取已注册任务名列表 */
  listTasks(): string[] {
    return Array.from(this.tasks.keys());
  }

  /** 停止所有任务 */
  stopAll(): void {
    for (const name of this.timers.keys()) {
      this.stop(name);
    }
  }

  /** 注销任务（先停止） */
  unregister(name: string): void {
    this.stop(name);
    this.tasks.delete(name);
    this.statuses.delete(name);
  }
}
