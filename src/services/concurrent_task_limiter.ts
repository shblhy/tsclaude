/**
 * ConcurrentTaskLimiter - 并发任务限制器
 *
 * 限制同时运行的任务数量，防止资源过载。
 * 提供 tryStart/finish 接口管理并发槽位。
 */
export class ConcurrentTaskLimiter {
  private maxConcurrency: number;
  private active: number = 0;

  constructor(maxConcurrency: number) {
    this.maxConcurrency = maxConcurrency;
  }

  getMaxConcurrency(): number { return this.maxConcurrency; }
  getActiveTasks(): number { return this.active; }
  getAvailableSlots(): number { return this.maxConcurrency - this.active; }
  hasCapacity(): boolean { return this.active < this.maxConcurrency; }

  tryStart(): boolean {
    if (!this.hasCapacity()) return false;
    this.active++;
    return true;
  }

  finish(): void {
    if (this.active > 0) this.active--;
  }
}
