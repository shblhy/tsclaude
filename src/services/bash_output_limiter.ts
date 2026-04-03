/**
 * BashOutputLimiter - Bash 输出大小限制器
 *
 * 对应 Claude Code 中对 Bash 工具输出的截断逻辑
 * 防止 `cat large_file` 等命令输出塞满 context window
 *
 * 特性：
 * - 按字符数截断（默认 MAX_OUTPUT_CHARS）
 * - 按行数截断（可选）
 * - 截断后附加统计提示，告知用户总行数/字符数
 */

/** 默认最大输出字符数（30000，与 Claude Code 接近） */
export const DEFAULT_MAX_OUTPUT_CHARS = 30_000;

/** 默认最大行数（500） */
export const DEFAULT_MAX_LINES = 500;

export interface BashOutputLimiterOptions {
  /** 最大字符数，默认 DEFAULT_MAX_OUTPUT_CHARS */
  maxOutputChars?: number;
  /** 最大行数，默认不限制 */
  maxLines?: number;
}

export class BashOutputLimiter {
  private readonly maxOutputChars: number;
  private readonly maxLines: number | null;

  constructor(options: BashOutputLimiterOptions = {}) {
    this.maxOutputChars = options.maxOutputChars ?? DEFAULT_MAX_OUTPUT_CHARS;
    this.maxLines = options.maxLines ?? null;
  }

  /**
   * 检查输出是否超过大小限制
   */
  isOversized(output: string): boolean {
    if (output.length > this.maxOutputChars) return true;
    if (this.maxLines !== null) {
      const lineCount = countLines(output);
      if (lineCount > this.maxLines) return true;
    }
    return false;
  }

  /**
   * 限制输出大小，超出时截断并附加提示
   */
  limitOutput(output: string): string {
    if (output === '') return output;

    // 先按行数截断
    if (this.maxLines !== null) {
      const lines = output.split('\n');
      if (lines.length > this.maxLines) {
        const kept = lines.slice(0, this.maxLines).join('\n');
        const hint = `\n[输出已截断: 共 ${lines.length} 行，只显示前 ${this.maxLines} 行]`;
        // 继续检查字符数
        output = kept + hint;
      }
    }

    // 再按字符数截断
    if (output.length > this.maxOutputChars) {
      const totalChars = output.length;
      const kept = output.slice(0, this.maxOutputChars);
      const hint = `\n[输出已截断: 共 ${totalChars} 字符，只显示前 ${this.maxOutputChars} 字符]`;
      return kept + hint;
    }

    return output;
  }
}

/** 统计字符串的行数（含最后一行，即使没有末尾换行） */
function countLines(s: string): number {
  if (s === '') return 0;
  let count = 1;
  for (let i = 0; i < s.length; i++) {
    if (s[i] === '\n') count++;
  }
  return count;
}
