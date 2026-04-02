/**
 * 阶段性能分析器
 *
 * 对应 Claude Code 的 --profile 性能分析模式底层机制
 *
 * 功能：
 * 1. mark(name) - 标记阶段开始（自动记录时间戳）
 * 2. end(name, durationMs?) - 结束阶段（手动传入耗时或自动计算）
 * 3. measureSync(name, fn) - 测量同步函数耗时
 * 4. measureAsync(name, fn) - 测量异步函数耗时
 * 5. formatReport() - 生成格式化性能报告
 * 6. getTotalDuration() - 获取所有阶段总耗时
 *
 * 设计：零依赖，使用 performance.now() 高精度计时
 */

/** 完成的阶段记录 */
export interface PhaseRecord {
  /** 阶段名称 */
  name: string;
  /** 耗时（毫秒） */
  durationMs: number;
  /** 阶段结束时间（performance.now()） */
  endTime: number;
}

/**
 * 阶段性能分析器
 *
 * 用法：
 * ```ts
 * const profiler = new PhaseProfiler();
 *
 * // 方式 1：mark + end
 * profiler.mark('api_call');
 * await apiCall();
 * profiler.end('api_call');
 *
 * // 方式 2：measureAsync
 * const result = await profiler.measureAsync('api_call', () => apiCall());
 *
 * console.log(profiler.formatReport());
 * ```
 */
export class PhaseProfiler {
  /** 已完成的阶段记录 */
  private records: PhaseRecord[] = [];
  /** 正在进行的阶段（名称 → 开始时间） */
  private pending = new Map<string, number>();

  /**
   * 标记阶段开始，记录当前时间戳
   * @param name 阶段名称
   */
  mark(name: string): void {
    this.pending.set(name, performance.now());
  }

  /**
   * 结束阶段，计算并记录耗时
   *
   * @param name 阶段名称
   * @param durationMs 可选：手动传入耗时（用于测试或外部计时）；
   *                   若不传，则使用与 mark() 的时间差自动计算
   */
  end(name: string, durationMs?: number): void {
    const now = performance.now();
    let duration: number;

    if (durationMs !== undefined) {
      duration = durationMs;
    } else {
      const startTime = this.pending.get(name);
      duration = startTime !== undefined ? now - startTime : 0;
    }

    this.pending.delete(name);

    this.records.push({
      name,
      durationMs: Math.round(duration * 100) / 100,
      endTime: now,
    });
  }

  /**
   * 测量同步函数的耗时
   *
   * @param name 阶段名称
   * @param fn 要测量的同步函数
   * @returns 函数的返回值
   */
  measureSync<T>(name: string, fn: () => T): T {
    const start = performance.now();
    let result: T;
    try {
      result = fn();
    } finally {
      const duration = performance.now() - start;
      this.records.push({
        name,
        durationMs: Math.round(duration * 100) / 100,
        endTime: performance.now(),
      });
    }
    return result!;
  }

  /**
   * 测量异步函数的耗时
   *
   * @param name 阶段名称
   * @param fn 要测量的异步函数
   * @returns Promise<函数的返回值>
   */
  async measureAsync<T>(name: string, fn: () => Promise<T>): Promise<T> {
    const start = performance.now();
    let result: T;
    try {
      result = await fn();
    } finally {
      const duration = performance.now() - start;
      this.records.push({
        name,
        durationMs: Math.round(duration * 100) / 100,
        endTime: performance.now(),
      });
    }
    return result!;
  }

  /**
   * 获取所有完成的阶段记录（按结束时间排序）
   */
  getRecords(): PhaseRecord[] {
    return this.records.slice().sort((a, b) => a.endTime - b.endTime);
  }

  /**
   * 获取所有阶段的总耗时（毫秒）
   */
  getTotalDuration(): number {
    return this.records.reduce((s, r) => s + r.durationMs, 0);
  }

  /**
   * 生成格式化性能报告
   */
  formatReport(): string {
    if (this.records.length === 0) {
      return '（无性能数据）';
    }

    const sorted = this.getRecords();
    const total = this.getTotalDuration();
    const maxDuration = Math.max(...sorted.map(r => r.durationMs));

    const lines: string[] = ['性能分析报告', ''];

    // 找出最慢阶段
    const slowest = sorted.reduce((a, b) => b.durationMs > a.durationMs ? b : a);

    for (const record of sorted) {
      const pct = total > 0 ? (record.durationMs / total) * 100 : 0;
      const barLen = maxDuration > 0 ? Math.round((record.durationMs / maxDuration) * 20) : 0;
      const bar = '█'.repeat(barLen) + '░'.repeat(20 - barLen);
      const timeStr = formatDuration(record.durationMs);
      const isSlowest = record.name === slowest.name ? ' ← 最慢' : '';
      const pctStr = pct.toFixed(1).padStart(5);
      lines.push(`  ${record.name.padEnd(20)} ${timeStr.padStart(8)}  [${bar}] ${pctStr}%${isSlowest}`);
    }

    lines.push('');
    lines.push(`  ${'总计'.padEnd(20)} ${formatDuration(total).padStart(8)}`);

    return lines.join('\n');
  }

  /**
   * 重置所有记录
   */
  reset(): void {
    this.records = [];
    this.pending.clear();
  }

  /**
   * 当前记录数量
   */
  get count(): number {
    return this.records.length;
  }
}

/** 格式化耗时为可读字符串 */
function formatDuration(ms: number): string {
  if (ms < 1000) return `${ms.toFixed(1)}ms`;
  if (ms < 60000) return `${(ms / 1000).toFixed(2)}s`;
  const minutes = Math.floor(ms / 60000);
  const secs = ((ms % 60000) / 1000).toFixed(1);
  return `${minutes}m${secs}s`;
}

/** 全局分析器单例（用于跨模块统计） */
export const globalProfiler = new PhaseProfiler();
