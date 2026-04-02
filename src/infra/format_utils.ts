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

// ── 数字 / Token / 时间格式化 ──────────────────────────────

/**
 * 格式化毫秒为秒（保留 1 位小数）
 * @example formatSecondsShort(1234) → "1.2s"
 */
export function formatSecondsShort(ms: number): string {
  return `${(ms / 1000).toFixed(1)}s`;
}

/**
 * 格式化数字为紧凑形式（1k, 1.5m 等）
 * 小于 1000 的数字保持原样
 * @example formatNumber(1500) → "1.5k"
 */
export function formatNumber(n: number): string {
  if (n < 1000) {
    return String(n);
  }
  // 使用 Intl.NumberFormat 的 compact notation
  const formatter = new Intl.NumberFormat('en-US', {
    notation: 'compact',
    maximumFractionDigits: 1,
    minimumFractionDigits: n >= 1000 ? 1 : 0,
  });
  return formatter.format(n).toLowerCase();
}

/**
 * 格式化 token 数量（整千时去掉 .0）
 * @example formatTokens(1000) → "1k", formatTokens(1500) → "1.5k"
 */
export function formatTokens(count: number): string {
  return formatNumber(count).replace('.0', '');
}

interface RelativeTimeOptions {
  now?: Date;
}

/**
 * 格式化相对时间（紧凑 narrow 风格）
 * @example formatRelativeTime(10秒前) → "10s ago"
 */
export function formatRelativeTime(
  date: Date,
  options: RelativeTimeOptions = {},
): string {
  const now = options.now ?? new Date();
  const diffMs = date.getTime() - now.getTime();
  const diffSec = Math.trunc(diffMs / 1000);

  const intervals: Array<{ unit: string; seconds: number }> = [
    { unit: 'y', seconds: 31536000 },
    { unit: 'mo', seconds: 2592000 },
    { unit: 'w', seconds: 604800 },
    { unit: 'd', seconds: 86400 },
    { unit: 'h', seconds: 3600 },
    { unit: 'm', seconds: 60 },
    { unit: 's', seconds: 1 },
  ];

  for (const { unit, seconds } of intervals) {
    if (Math.abs(diffSec) >= seconds) {
      const value = Math.trunc(diffSec / seconds);
      return diffSec < 0
        ? `${Math.abs(value)}${unit} ago`
        : `in ${value}${unit}`;
    }
  }

  return diffSec <= 0 ? '0s ago' : 'in 0s';
}

// ── 智能时间戳格式化 ──────────────────────────────

/**
 * 从 POSIX 环境变量推导 BCP 47 locale 标签
 * LC_ALL > LC_TIME > LANG，回退到 undefined（系统默认）
 */
function getLocale(): string | undefined {
  const raw =
    process.env.LC_ALL || process.env.LC_TIME || process.env.LANG || '';
  if (!raw || raw === 'C' || raw === 'POSIX') {
    return undefined;
  }
  const base = raw.split('.')[0]!.split('@')[0]!;
  if (!base) {
    return undefined;
  }
  const tag = base.replaceAll('_', '-');
  try {
    new Intl.DateTimeFormat(tag);
    return tag;
  } catch {
    return undefined;
  }
}

function startOfDay(d: Date): number {
  return new Date(d.getFullYear(), d.getMonth(), d.getDate()).getTime();
}

/**
 * 格式化 ISO 时间戳为简短标签（类似消息应用）
 *
 * 显示粒度随时间递减：
 * - 当天：      "1:30 PM"
 * - 6天内：     "Sunday, 4:15 PM"
 * - 更早：      "Sunday, Feb 20, 4:30 PM"
 *
 * 尊重 POSIX locale 环境变量（12h/24h、星期名、月份名）
 *
 * @param isoString ISO 8601 时间字符串
 * @param now 当前时间（可注入，便于测试）
 */
export function formatBriefTimestamp(
  isoString: string,
  now: Date = new Date(),
): string {
  const d = new Date(isoString);
  if (Number.isNaN(d.getTime())) {
    return '';
  }

  const locale = getLocale();
  const dayDiff = startOfDay(now) - startOfDay(d);
  const daysAgo = Math.round(dayDiff / 86_400_000);

  if (daysAgo === 0) {
    return d.toLocaleTimeString(locale, {
      hour: 'numeric',
      minute: '2-digit',
    });
  }

  if (daysAgo > 0 && daysAgo < 7) {
    return d.toLocaleString(locale, {
      weekday: 'long',
      hour: 'numeric',
      minute: '2-digit',
    });
  }

  return d.toLocaleString(locale, {
    weekday: 'long',
    month: 'short',
    day: 'numeric',
    hour: 'numeric',
    minute: '2-digit',
  });
}
