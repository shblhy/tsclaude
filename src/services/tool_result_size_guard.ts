/**
 * ToolResultSizeGuard
 *
 * 对应 Claude Code 的 maxResultSizeChars 工具输出大小限制机制。
 * 防止工具返回超大内容导致上下文超出预算。
 */

export enum TruncationStrategy {
  /** 保留头部（默认） */
  Head = 'head',
  /** 保留尾部 */
  Tail = 'tail',
  /** 保留头部和尾部，中间替换为省略提示 */
  Middle = 'middle',
}

export interface GuardOptions {
  /** 最大字符数 */
  maxChars: number;
  /** 截断策略，默认 Head */
  strategy?: TruncationStrategy;
  /** 截断提示文本，默认 '[truncated]' */
  truncationNotice?: string;
}

export interface EnforceResult {
  content: string;
  truncated: boolean;
  originalLength: number;
}

export class ToolResultSizeGuard {
  private readonly maxChars: number;
  private readonly strategy: TruncationStrategy;
  private readonly notice: string;

  private _totalEnforced = 0;
  private _totalTruncated = 0;
  private _totalBytesSaved = 0;

  constructor(options: GuardOptions) {
    this.maxChars = options.maxChars;
    this.strategy = options.strategy ?? TruncationStrategy.Head;
    this.notice = options.truncationNotice ?? '[truncated]';
  }

  /** 如果内容超过限制则截断，否则原样返回 */
  enforce(content: string): EnforceResult {
    this._totalEnforced++;
    const original = content.length;

    if (content.length <= this.maxChars) {
      return { content, truncated: false, originalLength: original };
    }

    this._totalTruncated++;
    this._totalBytesSaved += content.length - this.maxChars;

    const truncated = this.truncate(content);
    return { content: truncated, truncated: true, originalLength: original };
  }

  /** 检查内容是否超过限制（不修改） */
  checkLimit(content: string): boolean {
    return content.length > this.maxChars;
  }

  stats() {
    return {
      totalEnforced: this._totalEnforced,
      totalTruncated: this._totalTruncated,
      totalBytesSaved: this._totalBytesSaved,
    };
  }

  private truncate(content: string): string {
    const notice = this.notice;

    switch (this.strategy) {
      case TruncationStrategy.Tail: {
        const keep = this.maxChars - notice.length;
        if (keep <= 0) return content.slice(content.length - this.maxChars);
        return notice + content.slice(content.length - keep);
      }

      case TruncationStrategy.Middle: {
        const ellipsis = '...';
        const available = this.maxChars - ellipsis.length;
        if (available <= 0) return content.slice(0, this.maxChars);
        const headLen = Math.ceil(available / 2);
        const tailLen = Math.floor(available / 2);
        const head = content.slice(0, headLen);
        const tail = content.slice(content.length - tailLen);
        return head + ellipsis + tail;
      }

      case TruncationStrategy.Head:
      default: {
        const keep = this.maxChars - notice.length;
        if (keep <= 0) return content.slice(0, this.maxChars);
        return content.slice(0, keep) + notice;
      }
    }
  }
}
