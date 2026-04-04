/**
 * DebounceScheduler - 防抖调度器
 *
 * 延迟执行指定回调，在等待期间如有新调用则重置计时器。
 * 支持取消、立即执行（flush）和状态查询。
 */

export class DebounceScheduler {
  private timer: ReturnType<typeof setTimeout> | null = null;
  private delayMs: number;
  private callback: () => void;
  private fireCount = 0;

  constructor(callback: () => void, delayMs: number) {
    this.callback = callback;
    this.delayMs = delayMs;
  }

  /** 安排延迟执行（重置已有计时器） */
  schedule(): void {
    this.cancel();
    this.timer = setTimeout(() => {
      this.timer = null;
      this.fireCount++;
      this.callback();
    }, this.delayMs);
  }

  /** 取消待执行的回调 */
  cancel(): void {
    if (this.timer !== null) {
      clearTimeout(this.timer);
      this.timer = null;
    }
  }

  /** 立即执行回调并取消计时器 */
  flush(): void {
    this.cancel();
    this.fireCount++;
    this.callback();
  }

  /** 是否有待执行的回调 */
  isPending(): boolean {
    return this.timer !== null;
  }

  /** 获取总触发次数 */
  getFireCount(): number {
    return this.fireCount;
  }
}
