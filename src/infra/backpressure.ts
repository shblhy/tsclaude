/**
 * 第1层：基础设施层 - Backpressure
 *
 * 核心职责：
 * - 背压控制
 * - 流量控制
 * - 防止过载
 */

export class Backpressure {
  private buffer: Array<() => Promise<void>> = [];
  private running = 0;

  constructor(private capacity: number) {}

  async push(fn: () => Promise<void>): Promise<void> {
    while (this.running >= this.capacity) {
      await new Promise(resolve => setTimeout(resolve, 10));
    }

    this.running++;
    this.buffer.push(fn);

    try {
      await fn();
    } finally {
      this.running--;
      this.buffer.shift();
    }
  }

  size(): number {
    return this.buffer.length;
  }
}
