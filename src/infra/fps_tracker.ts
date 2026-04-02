/**
 * 第1层：基础设施层 - FPS 帧率追踪器
 *
 * 对应 Claude Code 的 src/utils/fpsTracker.ts
 *
 * 核心职责：
 * - 记录渲染帧时长
 * - 计算平均 FPS（总帧数 / 总时间）
 * - 计算 1% low FPS（最慢 1% 帧的帧率）
 * - 用于监控 UI 渲染性能
 */

export type FpsMetrics = {
  averageFps: number;
  low1PctFps: number;
};

export class FpsTracker {
  private frameDurations: number[] = [];
  private firstRenderTime: number | undefined;
  private lastRenderTime: number | undefined;

  record(durationMs: number): void {
    const now = performance.now();
    if (this.firstRenderTime === undefined) {
      this.firstRenderTime = now;
    }
    this.lastRenderTime = now;
    this.frameDurations.push(durationMs);
  }

  getMetrics(): FpsMetrics | undefined {
    if (
      this.frameDurations.length === 0 ||
      this.firstRenderTime === undefined ||
      this.lastRenderTime === undefined
    ) {
      return undefined;
    }

    const totalTimeMs = this.lastRenderTime - this.firstRenderTime;
    if (totalTimeMs <= 0) {
      return undefined;
    }

    const totalFrames = this.frameDurations.length;
    const averageFps = totalFrames / (totalTimeMs / 1000);

    const sorted = this.frameDurations.slice().sort((a, b) => b - a);
    const p99Index = Math.max(0, Math.ceil(sorted.length * 0.01) - 1);
    const p99FrameTimeMs = sorted[p99Index]!;
    const low1PctFps = p99FrameTimeMs > 0 ? 1000 / p99FrameTimeMs : 0;

    return {
      averageFps: Math.round(averageFps * 100) / 100,
      low1PctFps: Math.round(low1PctFps * 100) / 100,
    };
  }
}
