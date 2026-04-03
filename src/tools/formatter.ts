/**
 * 第4层：工具层 - 格式化工具
 *
 * 对应 Claude Code 的 src/tools/formatter.ts
 *
 * 功能：
 * - 数字格式化（千分位）
 * - 货币格式化
 * - 百分比格式化
 * - 字节大小格式化
 * - 时长格式化
 * - 电话号码格式化
 */

export class Formatter {
  static formatNumber(num: number): string {
    return num.toString().replace(/\B(?=(\d{3})+(?!\d))/g, ',');
  }

  static formatCurrency(num: number, symbol: string): string {
    return `${symbol}${this.formatNumber(Math.floor(num))}.${String(Math.round((num % 1) * 100)).padStart(2, '0')}`;
  }

  static formatPercent(num: number): string {
    return `${(num * 100).toFixed(2)}%`;
  }

  static formatBytes(bytes: number): string {
    const units = ['B', 'KB', 'MB', 'GB', 'TB'];
    let size = bytes;
    let unitIndex = 0;
    while (size >= 1024 && unitIndex < units.length - 1) {
      size /= 1024;
      unitIndex++;
    }
    return `${size.toFixed(2)} ${units[unitIndex]}`;
  }

  static formatDuration(ms: number): string {
    const seconds = Math.floor(ms / 1000);
    const minutes = Math.floor(seconds / 60);
    const hours = Math.floor(minutes / 60);
    const parts: string[] = [];
    if (hours > 0) parts.push(`${hours}h`);
    if (minutes % 60 > 0 || hours > 0) parts.push(`${minutes % 60}m`);
    parts.push(`${seconds % 60}s`);
    return parts.join(' ');
  }

  static formatPhone(phone: string): string {
    const digits = phone.replace(/\D/g, '');
    return `(${digits.slice(0, 3)}) ${digits.slice(3, 6)}-${digits.slice(6, 10)}`;
  }

  static formatJSON(obj: any): string {
    return JSON.stringify(obj, null, 2);
  }

  static formatList(arr: string[], separator = ', '): string {
    return arr.join(separator);
  }
}
