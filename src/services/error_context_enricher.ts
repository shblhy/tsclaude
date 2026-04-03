/**
 * 第3层：业务逻辑层 - ErrorContextEnricher
 *
 * 核心职责：
 * - 为错误对象附加结构化上下文信息（操作、工具、请求ID等）
 * - 合并基础上下文与调用时上下文
 * - 保留原始错误的 message / stack / code 属性
 */

export interface EnrichedError {
  message: string;
  stack?: string;
  code?: string;
  context: Record<string, unknown>;
  timestamp?: number;
  toString(): string;
}

export interface ErrorContextEnricherOptions {
  includeTimestamp?: boolean;
}

export class ErrorContextEnricher {
  private readonly includeTimestamp: boolean;
  private baseContext: Record<string, unknown> = {};

  constructor(options: ErrorContextEnricherOptions = {}) {
    this.includeTimestamp = options.includeTimestamp ?? true;
  }

  /**
   * 设置基础上下文（全局共享，会被调用时的上下文覆盖）
   */
  setBaseContext(ctx: Record<string, unknown>): void {
    this.baseContext = { ...ctx };
  }

  /**
   * 丰富错误对象，附加上下文信息
   */
  enrich(error: unknown, callContext: Record<string, unknown>): EnrichedError {
    const mergedContext = { ...this.baseContext, ...callContext };

    let message: string;
    let stack: string | undefined;
    let code: string | undefined;

    if (error instanceof Error) {
      message = error.message;
      stack = error.stack;
      code = (error as NodeJS.ErrnoException).code;
    } else {
      message = String(error);
    }

    const enriched: EnrichedError = {
      message,
      stack,
      code,
      context: mergedContext,
      timestamp: this.includeTimestamp ? Date.now() : undefined,
      toString() {
        const ctxStr = Object.entries(this.context)
          .map(([k, v]) => `${k}=${JSON.stringify(v)}`)
          .join(' ');
        return `${this.message} [${ctxStr}]`;
      },
    };

    return enriched;
  }
}
