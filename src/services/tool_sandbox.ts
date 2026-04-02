/**
 * 第3层：业务逻辑层 - 工具执行沙箱
 *
 * 为工具执行提供安全边界：
 * - 超时控制（防止工具永久阻塞）
 * - 输出大小限制（防止撑爆上下文）
 * - 错误容器化（异常不会传播）
 * - 执行时间记录
 */

/** 沙箱配置 */
export interface SandboxOptions {
  /** 超时时间（毫秒），默认 120000 (2分钟) */
  timeoutMs?: number;
  /** 输出最大字符数，默认 50000 */
  maxOutputChars?: number;
}

/** 沙箱执行结果 */
export interface SandboxResult {
  content: string;
  isError: boolean;
  timedOut: boolean;
  truncated: boolean;
  durationMs: number;
}

/** 工具返回格式 */
interface ToolOutput {
  content: string;
  isError: boolean;
}

const DEFAULT_TIMEOUT = 120_000;
const DEFAULT_MAX_OUTPUT = 50_000;

export class ToolSandbox {
  private timeoutMs: number;
  private maxOutputChars: number;

  constructor(options: SandboxOptions = {}) {
    this.timeoutMs = options.timeoutMs ?? DEFAULT_TIMEOUT;
    this.maxOutputChars = options.maxOutputChars ?? DEFAULT_MAX_OUTPUT;
  }

  /** 在沙箱中执行工具函数 */
  async execute(fn: () => ToolOutput | Promise<ToolOutput>): Promise<SandboxResult> {
    const startTime = Date.now();
    let content: string;
    let isError = false;
    let timedOut = false;
    let truncated = false;

    try {
      const result = await this.withTimeout(fn);
      content = result.content;
      isError = result.isError;
    } catch (err: any) {
      if (err.message === '__SANDBOX_TIMEOUT__') {
        content = `工具执行超时（${this.timeoutMs}ms）`;
        isError = true;
        timedOut = true;
      } else {
        content = `工具执行错误: ${err.message ?? String(err)}`;
        isError = true;
      }
    }

    // 输出大小限制
    if (content.length > this.maxOutputChars) {
      const original = content.length;
      content = content.slice(0, this.maxOutputChars) +
        `\n\n[输出已截断，共 ${original} 字符，显示前 ${this.maxOutputChars}]`;
      truncated = true;
    }

    return {
      content,
      isError,
      timedOut,
      truncated,
      durationMs: Date.now() - startTime,
    };
  }

  /** 带超时的执行 */
  private withTimeout(fn: () => ToolOutput | Promise<ToolOutput>): Promise<ToolOutput> {
    return new Promise((resolve, reject) => {
      const timer = setTimeout(() => {
        reject(new Error('__SANDBOX_TIMEOUT__'));
      }, this.timeoutMs);

      Promise.resolve(fn()).then(
        (result) => {
          clearTimeout(timer);
          resolve(result);
        },
        (err) => {
          clearTimeout(timer);
          reject(err);
        },
      );
    });
  }
}
