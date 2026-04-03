/**
 * ToolConcurrencyScheduler - 工具并发调度器
 *
 * 对应 Claude Code 的 StreamingToolExecutor 并发控制逻辑
 *
 * 调度策略：
 * - concurrencySafe=true：工具可以并行执行（如多个 Read 调用）
 * - concurrencySafe=false：工具需要独占执行（如 Bash 命令），通过 mutex 串行化
 *
 * 实现：
 * - 并发安全工具：直接 execute()，不等待任何锁
 * - 非并发安全工具：排队等待前一个非并发工具完成
 */

export interface ScheduledTask {
  id: string;
  concurrencySafe: boolean;
  execute(): Promise<unknown>;
}

export class ToolConcurrencyScheduler {
  /** 非并发安全工具的串行化队列（Promise 链） */
  private exclusiveChain: Promise<unknown> = Promise.resolve();
  /** 当前活跃任务数 */
  private active = 0;

  /**
   * 调度任务执行
   * - 并发安全：立即执行
   * - 非并发安全：排队等待
   */
  async schedule<T>(task: ScheduledTask & { execute(): Promise<T> }): Promise<T> {
    if (task.concurrencySafe) {
      return this.runTask(task);
    } else {
      return this.runExclusive(task);
    }
  }

  /**
   * 当前活跃任务数
   */
  activeCount(): number {
    return this.active;
  }

  /** 直接执行（并发安全） */
  private async runTask<T>(task: { execute(): Promise<T> }): Promise<T> {
    this.active++;
    try {
      return await task.execute();
    } finally {
      this.active--;
    }
  }

  /** 独占执行（非并发安全，排队串行） */
  private runExclusive<T>(task: ScheduledTask & { execute(): Promise<T> }): Promise<T> {
    const next = this.exclusiveChain.then(() => this.runTask(task));
    // 更新链：即使任务失败，链也要继续（使用 catch 吞掉错误只用于链延续）
    this.exclusiveChain = next.catch(() => {});
    return next;
  }
}
