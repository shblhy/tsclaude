/**
 * 第3层：服务层 - 消息截断器
 *
 * 处理超长消息的截断：
 * - 按字符或 token 估算截断
 * - 保留头尾内容（中间截断）
 * - 可自定义截断标记
 * - 批量截断消息列表
 */

export interface TruncateOptions {
  /** 最大字符数 */
  maxChars?: number;
  /** 最大 token 数（用估算，约 3.5 字符/token） */
  maxTokens?: number;
  /** 截断标记文本 */
  truncationMarker?: string;
}

export interface TruncateResult {
  text: string;
  truncated: boolean;
  originalLength: number;
}

const DEFAULT_MARKER = '\n[truncated: middle content omitted]\n';
const CHARS_PER_TOKEN = 3.5;

export class MessageTruncator {
  /** 截断单条消息 */
  static truncate(text: string, options: TruncateOptions = {}): TruncateResult {
    const originalLength = text.length;

    if (!text) {
      return { text, truncated: false, originalLength: 0 };
    }

    // 确定最大字符数
    let maxChars = options.maxChars;
    if (options.maxTokens !== undefined && maxChars === undefined) {
      maxChars = Math.floor(options.maxTokens * CHARS_PER_TOKEN);
    }

    if (maxChars === undefined || text.length <= maxChars) {
      return { text, truncated: false, originalLength };
    }

    const marker = options.truncationMarker ?? DEFAULT_MARKER;
    const available = maxChars - marker.length;

    if (available <= 0) {
      return { text: marker, truncated: true, originalLength };
    }

    // 保留头部和尾部，各占一半可用空间
    const headSize = Math.ceil(available / 2);
    const tailSize = Math.floor(available / 2);

    const head = text.slice(0, headSize);
    const tail = text.slice(text.length - tailSize);

    return {
      text: head + marker + tail,
      truncated: true,
      originalLength,
    };
  }

  /** 批量截断消息列表 */
  static truncateMessages(
    texts: string[],
    options: TruncateOptions = {},
  ): TruncateResult[] {
    return texts.map(t => this.truncate(t, options));
  }

  /** 估算 token 数 */
  static estimateTokens(text: string): number {
    return Math.ceil(text.length / CHARS_PER_TOKEN);
  }
}
