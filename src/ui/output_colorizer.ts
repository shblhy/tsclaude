/**
 * 第4层：UI层 - 终端输出着色器
 *
 * 提供 ANSI 颜色和样式支持：
 * - 前景色：red, green, yellow, blue, cyan, gray
 * - 样式：bold, dim, underline
 * - strip 去除 ANSI 转义码
 * - 条件着色（可禁用，用于非 TTY）
 * - 语义着色（success/error/warning/info）
 * - diff 着色（+绿/-红）
 */

// ANSI 颜色码
const CODES = {
  reset: '\x1b[0m',
  // 前景色
  red: '\x1b[31m',
  green: '\x1b[32m',
  yellow: '\x1b[33m',
  blue: '\x1b[34m',
  cyan: '\x1b[36m',
  gray: '\x1b[90m',
  // 样式
  bold: '\x1b[1m',
  dim: '\x1b[2m',
  underline: '\x1b[4m',
} as const;

type ColorName = 'red' | 'green' | 'yellow' | 'blue' | 'cyan' | 'gray';

function wrap(code: string, text: string): string {
  return `${code}${text}${CODES.reset}`;
}

/** 颜色工具 */
export const Color = {
  red:    (text: string) => wrap(CODES.red, text),
  green:  (text: string) => wrap(CODES.green, text),
  yellow: (text: string) => wrap(CODES.yellow, text),
  blue:   (text: string) => wrap(CODES.blue, text),
  cyan:   (text: string) => wrap(CODES.cyan, text),
  gray:   (text: string) => wrap(CODES.gray, text),
};

/** 样式工具 */
export const Style = {
  bold:      (text: string) => wrap(CODES.bold, text),
  dim:       (text: string) => wrap(CODES.dim, text),
  underline: (text: string) => wrap(CODES.underline, text),
};

// ANSI 转义码正则
const ANSI_REGEX = /\x1b\[[0-9;]*m/g;

export interface ColorizerOptions {
  enabled?: boolean;
}

export class OutputColorizer {
  private enabled: boolean;

  constructor(options: ColorizerOptions = {}) {
    this.enabled = options.enabled ?? true;
  }

  /** 按颜色名着色 */
  colorize(text: string, color: ColorName): string {
    if (!this.enabled) return text;
    const code = CODES[color];
    return code ? wrap(code, text) : text;
  }

  /** 去除 ANSI 转义码 */
  static strip(text: string): string {
    return text.replace(ANSI_REGEX, '');
  }

  /** diff 着色：+ 行绿色，- 行红色 */
  static colorizeDiff(diff: string): string {
    return diff.split('\n').map(line => {
      if (line.startsWith('+')) return Color.green(line);
      if (line.startsWith('-')) return Color.red(line);
      return line;
    }).join('\n');
  }

  /** 语义着色 */
  static success(text: string): string { return Color.green(text); }
  static error(text: string): string { return Color.red(text); }
  static warning(text: string): string { return Color.yellow(text); }
  static info(text: string): string { return Color.blue(text); }
}
