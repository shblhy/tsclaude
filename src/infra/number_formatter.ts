/**
 * 第1层：基础设施层 - 数字格式化器
 *
 * 数字格式化工具：
 * - formatNumber: 紧凑格式（1500 → 1.5k）
 * - formatTokens: token 计数（移除 .0）
 * - formatPercent: 百分比格式
 * - formatBytes: 字节大小格式
 */

/** 紧凑数字格式（1500 → 1.5k） */
export function formatNumber(num: number): string {
  if (num < 1000) return num.toString();
  if (num < 1000000) return (num / 1000).toFixed(1) + 'k';
  if (num < 1000000000) return (num / 1000000).toFixed(1) + 'm';
  return (num / 1000000000).toFixed(1) + 'b';
}

/** token 计数格式（移除 .0） */
export function formatTokens(count: number): string {
  return formatNumber(count).replace('.0', '');
}

/** 百分比格式 */
export function formatPercent(value: number, decimals = 0): string {
  return (value * 100).toFixed(decimals) + '%';
}

/** 字节大小格式 */
export function formatBytes(bytes: number): string {
  if (bytes < 1024) return bytes + ' B';
  if (bytes < 1048576) return (bytes / 1024).toFixed(1) + ' KB';
  if (bytes < 1073741824) return (bytes / 1048576).toFixed(1) + ' MB';
  return (bytes / 1073741824).toFixed(1) + ' GB';
}
