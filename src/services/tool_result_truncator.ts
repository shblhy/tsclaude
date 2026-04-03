/**
 * ToolResultTruncator - 工具结果截断器
 *
 * 对应 Claude Code Tool 接口的 maxResultSizeChars 属性
 * 每个工具都可以定义最大结果大小，超出时截断
 *
 * 特性：
 * - 全局默认限制（100_000 字符）
 * - 按工具名设置专属限制
 * - 截断后附加提示：总字符数、保留字符数
 */

/** 默认最大工具结果大小（100_000 字符） */
export const DEFAULT_MAX_RESULT_CHARS = 100_000;

export interface ToolResultTruncatorOptions {
  /** 全局默认最大字符数 */
  maxChars?: number;
  /** 按工具名指定专属限制 */
  perToolMaxChars?: Record<string, number>;
}

export class ToolResultTruncator {
  private readonly defaultMaxChars: number;
  private readonly perToolMaxChars: Record<string, number>;

  constructor(options: ToolResultTruncatorOptions = {}) {
    this.defaultMaxChars = options.maxChars ?? DEFAULT_MAX_RESULT_CHARS;
    this.perToolMaxChars = options.perToolMaxChars ?? {};
  }

  /**
   * 获取工具的字符限制
   */
  getLimit(toolName?: string): number {
    if (toolName && toolName in this.perToolMaxChars) {
      return this.perToolMaxChars[toolName]!;
    }
    return this.defaultMaxChars;
  }

  /**
   * 检查结果是否需要截断
   */
  needsTruncation(result: string, toolName?: string): boolean {
    return result.length > this.getLimit(toolName);
  }

  /**
   * 截断工具结果
   */
  truncate(result: string, toolName?: string): string {
    const limit = this.getLimit(toolName);
    if (result.length <= limit) return result;

    const totalChars = result.length;
    const kept = result.slice(0, limit);
    const hint = `\n[结果已截断: 共 ${totalChars} 字符，只显示前 ${limit} 字符]`;
    return kept + hint;
  }
}
