export class FpsPerformanceMonitor {
  private frameCount = 0;
  private frameTimes: number[] = [];
  private currentFps = 0;
  private threshold: number;

  constructor(threshold = 30) {
    this.threshold = threshold;
  }

  recordFrame(): void {
    this.frameCount++;
    const now = Date.now();
    this.frameTimes.push(now);
    // Keep only last second
    const cutoff = now - 1000;
    this.frameTimes = this.frameTimes.filter(t => t >= cutoff);
    this.currentFps = this.frameTimes.length;
  }

  getFps(): number {
    return this.currentFps;
  }

  getFrameCount(): number {
    return this.frameCount;
  }

  isHealthy(): boolean {
    return this.currentFps >= this.threshold;
  }

  getStats(): { fps: number; frameCount: number } {
    return { fps: this.currentFps, frameCount: this.frameCount };
  }

  reset(): void {
    this.frameCount = 0;
    this.frameTimes = [];
    this.currentFps = 0;
  }
}
