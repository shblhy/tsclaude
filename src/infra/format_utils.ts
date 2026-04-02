/**
 * 第1层：基础设施层 - 输出格式化与截断工具
 *
 * 对应 Claude Code 的 format.ts + outputLimits.ts + BashTool/utils.ts
 *
 * 核心职责：
 * - 文件大小格式化（bytes/KB/MB/GB）
 * - 时长格式化（毫秒 → 人类可读）
 * - 工具输出截断（超长内容截断并附加提示）
 * - 字符串中间截断（保留首尾）
 * - 去除首尾空行
 */

/**
 * 格式化文件大小为人类可读字符串
 * @example formatFileSize(1536) → "1.5KB"
 */
export function formatFileSize(sizeInBytes: number): string {
  const kb = sizeInBytes / 1024;
  if (kb < 1) {
    return `${sizeInBytes} bytes`;
  }
  if (kb < 1024) {
    return `${kb.toFixed(1).replace(/\.0$/, '')}KB`;
  }
  const mb = kb / 1024;
  if (mb < 1024) {
    return `${mb.toFixed(1).replace(/\.0$/, '')}MB`;
  }
  const gb = mb / 1024;
  return `${gb.toFixed(1).replace(/\.0$/, '')}GB`;
}

/**
 * 格式化毫秒时长为人类可读字符串
 * @example formatDuration(90000) → "1m 30s"
 */
export function formatDuration(ms: number): string {
  if (ms < 60000) {
    if (ms === 0) return '0s';
    const s = Math.floor(ms / 1000);
    return `${s}s`;
  }

  let days = Math.floor(ms / 86400000);
  let hours = Math.floor((ms % 86400000) / 3600000);
  let minutes = Math.floor((ms % 3600000) / 60000);
  let seconds = Math.round((ms % 60000) / 1000);

  // 处理进位
  if (seconds === 60) { seconds = 0; minutes++; }
  if (minutes === 60) { minutes = 0; hours++; }
  if (hours === 24) { hours = 0; days++; }

  if (days > 0) {
    return `${days}d ${hours}h ${minutes}m`;
  }
  if (hours > 0) {
    return `${hours}h ${minutes}m ${seconds}s`;
  }
  return `${minutes}m ${seconds}s`;
}

export interface FormatOutputResult {
  /** 总行数（截断前） */
  totalLines: number;
  /** 截断后的内容 */
  truncatedContent: string;
  /** 是否被截断 */
  wasTruncated: boolean;
}

/**
 * 格式化工具输出，超长内容截断并附加提示
 * @param content 原始输出内容
 * @param maxLength 最大字符数（默认 30000）
 */
export function formatOutput(content: string, maxLength = 30000): FormatOutputResult {
  const totalLines = countLines(content);

  if (content.length <= maxLength) {
    return { totalLines, truncatedContent: content, wasTruncated: false };
  }

  const truncatedPart = content.slice(0, maxLength);
  const remainingLines = countLinesAfter(content, maxLength);
  const truncated = `${truncatedPart}\n\n... [${remainingLines} lines truncated] ...`;

  return { totalLines, truncatedContent: truncated, wasTruncated: true };
}

/**
 * 中间截断字符串，保留首尾
 * @example truncateMiddle("abcdefghij", 7) → "ab…hij"
 */
export function truncateMiddle(text: string, maxLen: number): string {
  if (maxLen <= 0) return '';
  if (text.length <= maxLen) return text;
  if (maxLen === 1) return '…';
  if (maxLen <= 3) return text.slice(0, maxLen - 1) + '…';

  const half = Math.floor((maxLen - 1) / 2);
  const endLen = maxLen - 1 - half;
  return text.slice(0, half) + '…' + text.slice(-endLen);
}

/**
 * 去除首尾空行（保留中间空行和内容中的空白字符）
 */
export function stripEmptyLines(content: string): string {
  const lines = content.split('\n');

  let startIndex = 0;
  while (startIndex < lines.length && lines[startIndex]!.trim() === '') {
    startIndex++;
  }

  let endIndex = lines.length - 1;
  while (endIndex >= 0 && lines[endIndex]!.trim() === '') {
    endIndex--;
  }

  if (startIndex > endIndex) return '';
  return lines.slice(startIndex, endIndex + 1).join('\n');
}

// ── 内部工具函数 ──

function countLines(content: string): number {
  if (content.length === 0) return 1;
  let count = 1;
  for (let i = 0; i < content.length; i++) {
    if (content[i] === '\n') count++;
  }
  return count;
}

function countLinesAfter(content: string, offset: number): number {
  let count = 1;
  for (let i = offset; i < content.length; i++) {
    if (content[i] === '\n') count++;
  }
  return count;
}
