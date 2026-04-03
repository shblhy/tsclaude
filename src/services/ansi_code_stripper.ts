/**
 * 第3层：业务逻辑层 - AnsiCodeStripper
 *
 * 核心职责：
 * - 去除终端 ANSI 转义序列（颜色、光标控制、样式等）
 * - 计算可见字符长度（排除转义序列）
 * - 检测字符串是否包含 ANSI 代码
 */

// ANSI escape sequence pattern:
// ESC [ <params> <final_byte>  (CSI sequences)
// ESC <single_char>            (other 2-byte sequences)
const ANSI_PATTERN = /\x1b(?:\[[0-9;]*[a-zA-Z]|.)/g;

export class AnsiCodeStripper {
  /**
   * 去除字符串中所有 ANSI 转义序列，返回纯文本
   */
  strip(text: string): string {
    if (!text) return text;
    return text.replace(ANSI_PATTERN, '');
  }

  /**
   * 计算去除 ANSI 码后的可见字符数
   */
  visibleLength(text: string): number {
    return this.strip(text).length;
  }

  /**
   * 检测字符串是否含有 ANSI 转义序列
   */
  hasAnsiCodes(text: string): boolean {
    ANSI_PATTERN.lastIndex = 0;
    return ANSI_PATTERN.test(text);
  }
}
