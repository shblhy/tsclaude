/**
 * 第3层：业务逻辑层 - 用户输入校验器
 *
 * 校验和解析用户输入：
 * - 斜杠命令解析
 * - 命令有效性验证（含模糊建议）
 * - 路径格式校验
 * - 数字参数范围校验
 * - 注入检测（shell 命令注入）
 * - 输入清理
 */

export interface ParsedCommand {
  isCommand: boolean;
  command: string;
  args: string;
}

export interface ValidationResult {
  valid: boolean;
  error?: string;
  suggestion?: string;
}

export interface NumberValidation {
  valid: boolean;
  value?: number;
  error?: string;
}

export class InputValidator {
  /** 解析斜杠命令 */
  static parseCommand(input: string): ParsedCommand {
    const trimmed = input.trim();

    if (!trimmed.startsWith('/')) {
      return { isCommand: false, command: '', args: '' };
    }

    const spaceIdx = trimmed.indexOf(' ');
    if (spaceIdx === -1) {
      return { isCommand: true, command: trimmed, args: '' };
    }

    return {
      isCommand: true,
      command: trimmed.slice(0, spaceIdx),
      args: trimmed.slice(spaceIdx + 1).trim(),
    };
  }

  /** 验证命令是否已知 */
  static validateCommand(command: string, knownCommands: string[]): ValidationResult {
    if (knownCommands.includes(command)) {
      return { valid: true };
    }

    // 模糊匹配：找最相似的命令
    const suggestion = this.findClosest(command, knownCommands);

    return {
      valid: false,
      error: `未知命令: ${command}`,
      suggestion,
    };
  }

  /** 路径格式校验 */
  static isValidPath(path: string): boolean {
    if (!path || path.trim() === '') return false;
    // 基本校验：非空、不含 null 字节
    if (path.includes('\0')) return false;
    return true;
  }

  /** 数字参数校验 */
  static validateNumber(value: string, opts: { min?: number; max?: number }): NumberValidation {
    const num = parseFloat(value);
    if (isNaN(num)) {
      return { valid: false, error: `"${value}" 不是有效数字` };
    }
    if (opts.min !== undefined && num < opts.min) {
      return { valid: false, error: `${num} 小于最小值 ${opts.min}`, value: num };
    }
    if (opts.max !== undefined && num > opts.max) {
      return { valid: false, error: `${num} 大于最大值 ${opts.max}`, value: num };
    }
    return { valid: true, value: num };
  }

  /** 检测可疑的 shell 注入内容 */
  static hasSuspiciousContent(input: string, opts?: { codeContext?: boolean }): boolean {
    // 代码上下文中放宽检测
    if (opts?.codeContext) return false;

    // $() 命令替换
    if (/\$\(/.test(input)) return true;
    // 反引号命令替换
    if (/`[^`]+`/.test(input)) return true;
    // 分号命令链接
    if (/;\s*\w/.test(input)) return true;
    // && 命令链接
    if (/&&/.test(input)) return true;
    // 管道
    if (/\|/.test(input)) return true;

    return false;
  }

  /** 是否为空白 */
  static isBlank(input: string): boolean {
    return input.trim() === '';
  }

  /** 是否超长 */
  static isTooLong(input: string, maxLength: number): boolean {
    return input.length > maxLength;
  }

  /** 清理输入 */
  static sanitize(input: string): string {
    return input.trim();
  }

  /** 找最相似的命令（编辑距离或前缀匹配） */
  private static findClosest(input: string, candidates: string[]): string | undefined {
    // 先尝试前缀匹配
    const prefixMatches = candidates.filter(c => c.startsWith(input));
    if (prefixMatches.length === 1) return prefixMatches[0];
    if (prefixMatches.length > 1) return prefixMatches[0]; // 取第一个

    // 编辑距离
    let bestDist = Infinity;
    let best: string | undefined;

    for (const c of candidates) {
      const dist = this.editDistance(input, c);
      if (dist < bestDist && dist <= 3) {
        bestDist = dist;
        best = c;
      }
    }

    return best;
  }

  /** 简单编辑距离 */
  private static editDistance(a: string, b: string): number {
    const m = a.length, n = b.length;
    const dp: number[][] = Array.from({ length: m + 1 }, (_, i) =>
      Array.from({ length: n + 1 }, (_, j) => i === 0 ? j : j === 0 ? i : 0)
    );

    for (let i = 1; i <= m; i++) {
      for (let j = 1; j <= n; j++) {
        dp[i][j] = a[i - 1] === b[j - 1]
          ? dp[i - 1][j - 1]
          : 1 + Math.min(dp[i - 1][j], dp[i][j - 1], dp[i - 1][j - 1]);
      }
    }

    return dp[m][n];
  }
}
