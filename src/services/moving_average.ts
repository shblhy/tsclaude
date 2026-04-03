/**
 * MovingAverage - 移动平均计算器
 *
 * 支持简单移动平均（SMA）和指数移动平均（EMA）。
 * 常用于时序数据平滑、趋势判断、异常检测。
 */

/** 简单移动平均（Simple Moving Average） */
export class SimpleMovingAverage {
  private window: number[] = [];
  private readonly size: number;

  constructor(windowSize: number) {
    if (windowSize <= 0) throw new Error('Window size must be positive');
    this.size = windowSize;
  }

  /** 添加一个值，返回当前平均值 */
  add(value: number): number {
    this.window.push(value);
    if (this.window.length > this.size) {
      this.window.shift();
    }
    return this.get();
  }

  /** 获取当前移动平均值 */
  get(): number {
    if (this.window.length === 0) return 0;
    return this.window.reduce((a, b) => a + b, 0) / this.window.length;
  }

  /** 是否已填满窗口 */
  isFull(): boolean {
    return this.window.length >= this.size;
  }

  /** 获取当前窗口大小 */
  currentSize(): number {
    return this.window.length;
  }

  /** 重置 */
  reset(): void {
    this.window = [];
  }
}

/** 指数移动平均（Exponential Moving Average） */
export class ExponentialMovingAverage {
  private ema: number | null = null;
  private readonly alpha: number;

  /**
   * @param alpha 平滑系数 (0, 1)，越小越平滑，越大越敏感
   *              通常设为 2 / (period + 1)
   */
  constructor(alpha: number) {
    if (alpha <= 0 || alpha >= 1) throw new Error('Alpha must be in (0, 1)');
    this.alpha = alpha;
  }

  /** 添加值，返回当前 EMA */
  add(value: number): number {
    if (this.ema === null) {
      this.ema = value;
    } else {
      this.ema = this.alpha * value + (1 - this.alpha) * this.ema;
    }
    return this.ema;
  }

  /** 获取当前 EMA（未初始化则返回 null） */
  get(): number | null {
    return this.ema;
  }

  /** 重置 */
  reset(): void {
    this.ema = null;
  }
}
