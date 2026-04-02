/**
 * 第1层：基础设施层 - 清理注册表与优雅关闭
 *
 * 对应 Claude Code 的 cleanupRegistry.ts + gracefulShutdown.ts
 *
 * 核心职责：
 * - 全局清理函数注册表（register/unregister/runAll）
 * - 优雅关闭管理（防重入、超时保护、关闭通知）
 * - 进程信号处理基础设施
 */

/**
 * 清理函数注册表
 * 管理需要在关闭时执行的异步清理函数
 */
export class CleanupRegistry {
  private cleanups = new Set<() => Promise<void>>();

  /** 注册清理函数，返回取消注册的函数 */
  register(cleanupFn: () => Promise<void>): () => void {
    this.cleanups.add(cleanupFn);
    return () => { this.cleanups.delete(cleanupFn); };
  }

  /** 执行所有注册的清理函数（并行执行，单个失败不影响其他） */
  async runAll(timeoutMs?: number): Promise<void> {
    const tasks = Array.from(this.cleanups).map(fn =>
      fn().catch(() => {}), // 吞掉单个清理函数的错误
    );

    if (timeoutMs !== undefined) {
      await Promise.race([
        Promise.all(tasks),
        new Promise<void>(resolve => setTimeout(resolve, timeoutMs)),
      ]);
    } else {
      await Promise.all(tasks);
    }
  }

  /** 已注册的清理函数数量 */
  get size(): number {
    return this.cleanups.size;
  }

  /** 清空所有注册 */
  clear(): void {
    this.cleanups.clear();
  }
}

export interface GracefulShutdownOptions {
  /** 清理超时毫秒数（默认 5000） */
  timeoutMs?: number;
}

/**
 * 优雅关闭管理器
 *
 * 功能：
 * - 注册清理回调
 * - 防止重复关闭
 * - 超时保护（防止清理函数卡死）
 * - 关闭事件通知
 */
export class GracefulShutdown {
  private registry = new CleanupRegistry();
  private shutdownListeners: Array<() => void> = [];
  private shuttingDown = false;
  private _exitCode = 0;
  private timeoutMs: number;

  constructor(options?: GracefulShutdownOptions) {
    this.timeoutMs = options?.timeoutMs ?? 5000;
  }

  /** 是否正在关闭 */
  get isShuttingDown(): boolean {
    return this.shuttingDown;
  }

  /** 退出码 */
  get exitCode(): number {
    return this._exitCode;
  }

  /** 注册清理函数 */
  registerCleanup(cleanupFn: () => Promise<void>): () => void {
    return this.registry.register(cleanupFn);
  }

  /** 注册关闭通知回调 */
  onShutdown(listener: () => void): void {
    this.shutdownListeners.push(listener);
  }

  /** 执行优雅关闭 */
  async shutdown(exitCode = 0): Promise<void> {
    if (this.shuttingDown) return;
    this.shuttingDown = true;
    this._exitCode = exitCode;

    // 通知监听器
    for (const listener of this.shutdownListeners) {
      try { listener(); } catch { /* ignore */ }
    }

    // 执行清理（带超时保护）
    await this.registry.runAll(this.timeoutMs);
  }
}
