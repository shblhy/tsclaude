/**
 * 第1层：基础设施层 - 字符串工具集
 *
 * 对应 Claude Code 的 stringUtils.ts
 *
 * 核心职责：
 * - 正则转义（escapeRegExp）
 * - 首字母大写（capitalize）
 * - 单复数处理（plural）
 * - 首行提取（firstLineOf）
 * - 字符计数（countCharInString）
 * - 全角转半角（CJK 输入法兼容）
 * - 安全拼接与截断（safeJoinLines、EndTruncatingAccumulator、truncateToLines）
 */

/**
 * 转义正则特殊字符，使字符串可安全用于 new RegExp()
 */
export function escapeRegExp(str: string): string {
  return str.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

/**
 * 首字母大写，保留后续字符不变
 * 注意：与 lodash capitalize 不同，不会将后续字符转小写
 */
export function capitalize(str: string): string {
  return str.charAt(0).toUpperCase() + str.slice(1);
}

/**
 * 根据数量返回单数或复数形式
 * @example plural(1, 'file') → 'file'
 * @example plural(3, 'file') → 'files'
 * @example plural(2, 'entry', 'entries') → 'entries'
 */
export function plural(
  n: number,
  word: string,
  pluralWord = word + 's',
): string {
  return n === 1 ? word : pluralWord;
}

/**
 * 提取字符串第一行（不分配 split 数组）
 */
export function firstLineOf(s: string): string {
  const nl = s.indexOf('\n');
  return nl === -1 ? s : s.slice(0, nl);
}

/**
 * 计算字符在字符串中的出现次数
 * 使用 indexOf 跳跃而非逐字符遍历
 */
export function countCharInString(
  str: { indexOf(search: string, start?: number): number },
  char: string,
  start = 0,
): number {
  let count = 0;
  let i = str.indexOf(char, start);
  while (i !== -1) {
    count++;
    i = str.indexOf(char, i + 1);
  }
  return count;
}

/**
 * 全角数字转半角（CJK 输入法兼容）
 * ０１２３…９ → 0123…9
 */
export function normalizeFullWidthDigits(input: string): string {
  return input.replace(/[０-９]/g, ch =>
    String.fromCharCode(ch.charCodeAt(0) - 0xfee0),
  );
}

/**
 * 全角空格转半角空格
 * U+3000 → U+0020
 */
export function normalizeFullWidthSpace(input: string): string {
  return input.replace(/\u3000/g, ' ');
}

const MAX_STRING_LENGTH = 2 ** 25;

/**
 * 安全拼接字符串数组，超出限制时截断
 */
export function safeJoinLines(
  lines: string[],
  delimiter: string = ',',
  maxSize: number = MAX_STRING_LENGTH,
): string {
  const truncationMarker = '...[truncated]';
  let result = '';

  for (const line of lines) {
    const delimiterToAdd = result ? delimiter : '';
    const fullAddition = delimiterToAdd + line;

    if (result.length + fullAddition.length <= maxSize) {
      result += fullAddition;
    } else {
      const remainingSpace =
        maxSize -
        result.length -
        delimiterToAdd.length -
        truncationMarker.length;

      if (remainingSpace > 0) {
        result +=
          delimiterToAdd + line.slice(0, remainingSpace) + truncationMarker;
      } else {
        result += truncationMarker;
      }
      return result;
    }
  }
  return result;
}

/**
 * 尾部截断累积器
 * 安全处理大输出：超出限制时截断末尾，保留开头
 */
export class EndTruncatingAccumulator {
  private content: string = '';
  private isTruncated = false;
  private totalBytesReceived = 0;

  constructor(private readonly maxSize: number = MAX_STRING_LENGTH) {}

  /** 追加数据，超限时截断 */
  append(data: string | Buffer): void {
    const str = typeof data === 'string' ? data : data.toString();
    this.totalBytesReceived += str.length;

    if (this.isTruncated && this.content.length >= this.maxSize) {
      return;
    }

    if (this.content.length + str.length > this.maxSize) {
      const remainingSpace = this.maxSize - this.content.length;
      if (remainingSpace > 0) {
        this.content += str.slice(0, remainingSpace);
      }
      this.isTruncated = true;
    } else {
      this.content += str;
    }
  }

  /** 返回累积内容（截断时附加标记） */
  toString(): string {
    if (!this.isTruncated) {
      return this.content;
    }
    const truncatedBytes = this.totalBytesReceived - this.maxSize;
    const truncatedKB = Math.round(truncatedBytes / 1024);
    return this.content + `\n... [output truncated - ${truncatedKB}KB removed]`;
  }

  /** 清空 */
  clear(): void {
    this.content = '';
    this.isTruncated = false;
    this.totalBytesReceived = 0;
  }

  get length(): number {
    return this.content.length;
  }

  get truncated(): boolean {
    return this.isTruncated;
  }

  get totalBytes(): number {
    return this.totalBytesReceived;
  }
}

/**
 * 截断到指定行数，超出时加省略号
 */
export function truncateToLines(text: string, maxLines: number): string {
  const lines = text.split('\n');
  if (lines.length <= maxLines) {
    return text;
  }
  return lines.slice(0, maxLines).join('\n') + '\u2026';
}
