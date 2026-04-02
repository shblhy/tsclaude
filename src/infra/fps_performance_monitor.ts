/**
 * 渲染性能监控器（增强版）
 *
 * 在基础 FpsTracker 之上增加：
 * 1. 卡顿帧检测（单帧超过阈值 → jankCount 计数）
 * 2. 卡顿率统计（jankRate = jankCount / totalFrames）
 * 3. 最坏帧时长追踪（worstFrameMs）
 * 4. isSmooth 判断（averageFps >= TARGET_FPS * 0.9）
 * 5. formatReport 格式化输出渲染报告
 *
 * 对应 Claude Code 的 FpsMetricsProvider + FpsTracker 结合体，
 * 适配 tsclaude 的纯 Node.js 终端环境（无 React 依赖）。
 */

/** 目标帧率：60 FPS */
export const TARGET_FPS = 60;

/**
 * 卡顿帧阈值：单帧渲染超过此时长视为卡顿。
 * 60fps 下每帧约 16.67ms，阈值设为 3 倍（50ms）。
 */
export const JANK_THRESHOLD_MS = 50;

/** 平滑度判断阈值：平均 FPS 低于目标的 90% 视为不流畅 */
const SMOOTH_THRESHOLD_RATIO = 0.9;

/** 性能报告 */
export interface PerformanceReport {
  /** 总帧数 */
  totalFrames: number;
  /** 平均 FPS */
  averageFps: number;
  /** 1% 最低 FPS（最慢 1% 帧的帧率） */
  low1PctFps: number;
  /** 卡顿帧数（单帧 > JANK_THRESHOLD_MS） */
  jankCount: number;
  /** 卡顿率（0-1） */
  jankRate: number;
  /** 最坏帧时长（毫秒） */
  worstFrameMs: number;
  /** 是否流畅（averageFps >= TARGET_FPS * 0.9） */
  isSmooth: boolean;
  /** 总监控时长（毫秒） */
  totalDurationMs: number;
}

/**
 * 渲染性能监控器
 *
 * 用法：
 * - 每次渲染完成后调用 recordFrame(durationMs)
 * - 随时调用 getReport() 获取当前性能报告
 * - formatReport() 获取格式化文本
 * - reset() 清空历史记录
 */
export class FpsPerformanceMonitor {
  private frameDurations: number[] = [];
  private jankCount = 0;
  private worstFrameMs = 0;
  private firstFrameTime: number | undefined;
  private lastFrameTime: number | undefined;

  /**
   * 记录一帧的渲染时长。
   * @param durationMs 本帧渲染耗时（毫秒）
   */
  recordFrame(durationMs: number): void {
    const now = performance.now();
    if (this.firstFrameTime === undefined) {
      this.firstFrameTime = now;
    }
    this.lastFrameTime = now;

    this.frameDurations.push(durationMs);

    // 卡顿检测
    if (durationMs > JANK_THRESHOLD_MS) {
      this.jankCount++;
    }

    // 最坏帧追踪
    if (durationMs > this.worstFrameMs) {
      this.worstFrameMs = durationMs;
    }
  }

  /**
   * 获取当前性能报告。
   * @returns PerformanceReport，若无帧数据则返回 null
   */
  getReport(): PerformanceReport | null {
    if (
      this.frameDurations.length === 0 ||
      this.firstFrameTime === undefined ||
      this.lastFrameTime === undefined
    ) {
      return null;
    }

    // 优先使用帧时长之和计算总时间（测试环境下 wall clock 差为 0）
    const sumDurationsMs = this.frameDurations.reduce((s, d) => s + d, 0);
    const wallClockMs = this.lastFrameTime - this.firstFrameTime;
    // 取二者较大值，避免极快执行导致 wall clock 为 0
    const totalDurationMs = Math.max(wallClockMs, sumDurationsMs);

    if (totalDurationMs <= 0) {
      return null;
    }

    const totalFrames = this.frameDurations.length;
    const averageFps = totalFrames / (totalDurationMs / 1000);

    // 1% low FPS：最慢 1% 帧的帧率
    const sorted = this.frameDurations.slice().sort((a, b) => b - a);
    const p99Index = Math.max(0, Math.ceil(sorted.length * 0.01) - 1);
    const p99FrameTimeMs = sorted[p99Index]!;
    const low1PctFps = p99FrameTimeMs > 0 ? 1000 / p99FrameTimeMs : 0;

    const jankRate = totalFrames > 0 ? this.jankCount / totalFrames : 0;
    const isSmooth = averageFps >= TARGET_FPS * SMOOTH_THRESHOLD_RATIO;

    return {
      totalFrames,
      averageFps: Math.round(averageFps * 100) / 100,
      low1PctFps: Math.round(low1PctFps * 100) / 100,
      jankCount: this.jankCount,
      jankRate: Math.round(jankRate * 1000) / 1000,
      worstFrameMs: Math.round(this.worstFrameMs * 100) / 100,
      isSmooth,
      totalDurationMs: Math.round(wallClockMs),
    };
  }

  /**
   * 格式化渲染性能报告为可读文本。
   */
  formatReport(): string {
    const r = this.getReport();
    if (!r) return '（无渲染数据）';

    const smoothLabel = r.isSmooth ? '流畅' : '卡顿';
    const jankPct = (r.jankRate * 100).toFixed(1);

    const lines = [
      `渲染性能报告 [${smoothLabel}]`,
      `  平均 FPS:    ${r.averageFps.toFixed(1)} fps`,
      `  1% Low FPS:  ${r.low1PctFps.toFixed(1)} fps`,
      `  总帧数:      ${r.totalFrames}`,
      `  卡顿帧:      ${r.jankCount} (${jankPct}%)`,
      `  最坏帧:      ${r.worstFrameMs.toFixed(1)} ms`,
      `  监控时长:    ${(r.totalDurationMs / 1000).toFixed(1)} s`,
    ];

    return lines.join('\n');
  }

  /**
   * 重置所有统计数据。
   */
  reset(): void {
    this.frameDurations = [];
    this.jankCount = 0;
    this.worstFrameMs = 0;
    this.firstFrameTime = undefined;
    this.lastFrameTime = undefined;
  }

  /** 当前总帧数（快速访问） */
  get totalFrames(): number {
    return this.frameDurations.length;
  }
}
