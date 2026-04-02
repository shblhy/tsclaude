/**
 * 工具执行超时管理器
 *
 * 为工具调用设置超时限制，防止长时间阻塞。
 * 功能：
 * - 默认超时 + 工具级自定义超时
 * - 超时自动中断（Promise.race）
 * - 执行统计（总数/成功/失败/超时）
 * - 执行时长记录
 * - timeout=0 表示无限超时
 */

/** 超时配置 */
export interface TimeoutConfig {
  /** 默认超时（毫秒），0 表示无限 */
  defaultTimeout: number;
}

/** 执行结果 */
export interface ExecutionResult<T = unknown> {
  /** 是否成功 */
  success: boolean;
  /** 返回值（成功时） */
  value?: T;
  /** 错误（失败时） */
  error?: Error;
  /** 是否因超时失败 */
  timedOut: boolean;
  /** 执行时长（毫秒） */
  durationMs?: number;
}

/** 统计信息 */
export interface TimeoutStats {
  /** 总执行次数 */
  totalExecutions: number;
  /** 成功次数 */
  successCount: number;
  /** 失败次数（含超时） */
  errorCount: number;
  /** 超时次数 */
  timeoutCount: number;
}

/**
 * 工具执行超时管理器
 */
export class ToolTimeoutManager {
  private readonly defaultTimeout: number;
  private toolTimeouts = new Map<string, number>();

  private stats: TimeoutStats = {
    totalExecutions: 0,
    successCount: 0,
    errorCount: 0,
    timeoutCount: 0,
  };

  constructor(config: TimeoutConfig) {
    this.defaultTimeout = config.defaultTimeout;
  }

  /**
   * 设置特定工具的超时时间
   */
  setToolTimeout(toolName: string, timeoutMs: number): void {
    this.toolTimeouts.set(toolName, timeoutMs);
  }

  /**
   * 获取工具的超时时间（工具级 > 默认）
   */
  getToolTimeout(toolName: string): number {
    return this.toolTimeouts.get(toolName) ?? this.defaultTimeout;
  }

  /**
   * 执行工具函数（带超时保护）
   */
  async execute<T>(toolName: string, fn: () => Promise<T>): Promise<ExecutionResult<T>> {
    this.stats.totalExecutions++;

    const timeout = this.getToolTimeout(toolName);
    const startTime = Date.now();

    // timeout=0 表示无限超时
    if (timeout === 0) {
      try {
        const value = await fn();
        this.stats.successCount++;
        return {
          success: true,
          value,
          timedOut: false,
          durationMs: Date.now() - startTime,
        };
      } catch (error) {
        this.stats.errorCount++;
        return {
          success: false,
          error: error instanceof Error ? error : new Error(String(error)),
          timedOut: false,
          durationMs: Date.now() - startTime,
        };
      }
    }

    // 带超时的执行
    const timeoutPromise = new Promise<never>((_, reject) => {
      setTimeout(() => reject(new Error(`Tool "${toolName}" timed out after ${timeout}ms`)), timeout);
    });

    try {
      const value = await Promise.race([fn(), timeoutPromise]);
      this.stats.successCount++;
      return {
        success: true,
        value,
        timedOut: false,
        durationMs: Date.now() - startTime,
      };
    } catch (error) {
      const err = error instanceof Error ? error : new Error(String(error));
      const isTimeout = err.message.includes('timed out');

      this.stats.errorCount++;
      if (isTimeout) {
        this.stats.timeoutCount++;
      }

      return {
        success: false,
        error: err,
        timedOut: isTimeout,
        durationMs: Date.now() - startTime,
      };
    }
  }

  /**
   * 获取统计信息
   */
  getStats(): TimeoutStats {
    return { ...this.stats };
  }

  /**
   * 重置统计
   */
  resetStats(): void {
    this.stats = {
      totalExecutions: 0,
      successCount: 0,
      errorCount: 0,
      timeoutCount: 0,
    };
  }
}
