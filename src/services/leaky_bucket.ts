/**
 * LeakyBucket - 漏桶限流算法
 *
 * 实现漏桶（Leaky Bucket）算法：请求以固定速率"漏出"处理，
 * 超出桶容量的请求被拒绝，从而平滑流量突刺。
 */

export class LeakyBucket {
  private queue: number[] = [];
  private readonly capacity: number;
  private readonly leakRateMs: number; // 每次漏出间隔（毫秒）
  private lastLeakTime: number;

  constructor(capacity: number, leakRatePerSecond: number, now: number = Date.now()) {
    this.capacity = capacity;
    this.leakRateMs = 1000 / leakRatePerSecond;
    this.lastLeakTime = now;
  }

  /** 尝试加入一个请求，返回是否成功（桶未满） */
  add(now: number = Date.now()): boolean {
    this.leak(now);
    if (this.queue.length >= this.capacity) {
      return false;
    }
    this.queue.push(now);
    return true;
  }

  /** 获取当前桶内等待的请求数 */
  getSize(now: number = Date.now()): number {
    this.leak(now);
    return this.queue.length;
  }

  /** 判断桶是否已满 */
  isFull(now: number = Date.now()): boolean {
    this.leak(now);
    return this.queue.length >= this.capacity;
  }

  /** 获取桶容量 */
  getCapacity(): number {
    return this.capacity;
  }

  /** 强制清空桶 */
  drain(): void {
    this.queue = [];
  }

  private leak(now: number): void {
    const elapsed = now - this.lastLeakTime;
    const leakCount = Math.floor(elapsed / this.leakRateMs);
    if (leakCount > 0) {
      this.queue.splice(0, leakCount);
      this.lastLeakTime = now;
    }
  }
}
