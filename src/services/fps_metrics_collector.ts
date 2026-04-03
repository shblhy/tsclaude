/**
 * 第2层：UI 层 - 终端 UI FPS 性能监控
 *
 * 对应 Claude Code 的 fps_performance_monitor.ts / FpsMetricsProvider
 * 监控终端 UI 的帧率，检测卡顿（jank），计算平均/最小/最大 FPS
 * 在 React/Ink 渲染循环中，每帧调用 recordFrame()
 */

export interface FpsStats {
  fps: number;
  minFps: number;
  maxFps: number;
  frameCount: number;
  hasStutter: boolean;
}

export interface FpsMetricsOptions {
  /** 滑动窗口大小（帧数），默认 60 */
  windowSize?: number;
  /** 卡顿阈值（ms），帧间隔超过此值视为卡顿，默认 100ms */
  stutterThresholdMs?: number;
}

export class FpsMetricsCollector {
  private readonly _windowSize: number;
  private readonly _stutterThreshold: number;
  /** 帧时间戳环形缓冲区 */
  private _frames: number[] = [];
  private _stutterDetected: boolean = false;

  constructor(options: FpsMetricsOptions = {}) {
    this._windowSize = options.windowSize ?? 60;
    this._stutterThreshold = options.stutterThresholdMs ?? 100;
  }

  /**
   * 记录一帧的时间戳
   * @param timestampMs 帧时间戳（毫秒），默认使用 Date.now()
   */
  recordFrame(timestampMs?: number): void {
    const ts = timestampMs ?? Date.now();

    // 检测卡顿：与上一帧间隔超过阈值
    if (this._frames.length > 0) {
      const lastFrame = this._frames[this._frames.length - 1]!;
      if (ts - lastFrame > this._stutterThreshold) {
        this._stutterDetected = true;
      }
    }

    this._frames.push(ts);

    // 维护滑动窗口大小
    if (this._frames.length > this._windowSize) {
      this._frames.shift();
    }
  }

  /**
   * 计算当前平均 FPS
   * 使用窗口内最早和最近帧的时间差
   */
  getFps(): number {
    if (this._frames.length < 2) return 0;
    const oldest = this._frames[0]!;
    const newest = this._frames[this._frames.length - 1]!;
    const durationSec = (newest - oldest) / 1000;
    if (durationSec === 0) return 0;
    return (this._frames.length - 1) / durationSec;
  }

  /** 返回窗口内逐帧 FPS 的最小值 */
  getMinFps(): number {
    if (this._frames.length < 2) return 0;
    let minFps = Infinity;
    for (let i = 1; i < this._frames.length; i++) {
      const interval = this._frames[i]! - this._frames[i - 1]!;
      if (interval > 0) {
        const fps = 1000 / interval;
        if (fps < minFps) minFps = fps;
      }
    }
    return minFps === Infinity ? 0 : minFps;
  }

  /** 返回窗口内逐帧 FPS 的最大值 */
  getMaxFps(): number {
    if (this._frames.length < 2) return 0;
    let maxFps = 0;
    for (let i = 1; i < this._frames.length; i++) {
      const interval = this._frames[i]! - this._frames[i - 1]!;
      if (interval > 0) {
        const fps = 1000 / interval;
        if (fps > maxFps) maxFps = fps;
      }
    }
    return maxFps;
  }

  /** 是否检测到卡顿（帧间隔超过 stutterThreshold） */
  hasStutter(): boolean {
    return this._stutterDetected;
  }

  /** 当前窗口内的帧数 */
  getFrameCount(): number {
    return this._frames.length;
  }

  /** 返回综合统计信息 */
  getStats(): FpsStats {
    return {
      fps: this.getFps(),
      minFps: this.getMinFps(),
      maxFps: this.getMaxFps(),
      frameCount: this.getFrameCount(),
      hasStutter: this.hasStutter(),
    };
  }

  /** 重置所有数据 */
  reset(): void {
    this._frames = [];
    this._stutterDetected = false;
  }
}
