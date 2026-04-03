/**
 * MessagePruner - 消息裁剪器
 *
 * 对应 Claude Code 的上下文窗口管理：
 * - 保留最近 N 条消息（超出时从头裁剪）
 * - 可选保留第一条 system 消息
 * - 支持按字符数限制
 * - 返回裁剪统计信息
 */

export interface MessagePrunerOptions {
  /** 最大消息条数（不含 system），默认 Infinity */
  maxMessages?: number;
  /** 最大总字符数，默认 Infinity */
  maxChars?: number;
  /** 是否始终保留第一条 system 消息，默认 true */
  preserveSystem?: boolean;
}

export interface PruneResult<T> {
  messages: T[];
  prunedCount: number;
  totalChars: number;
}

type Message = { role: string; content: string | object[] };

/** 提取消息文本长度 */
function charLen(msg: Message): number {
  if (typeof msg.content === 'string') return msg.content.length;
  return JSON.stringify(msg.content).length;
}

export class MessagePruner {
  private readonly maxMessages: number;
  private readonly maxChars: number;
  private readonly preserveSystem: boolean;

  constructor(options: MessagePrunerOptions = {}) {
    this.maxMessages = options.maxMessages ?? Infinity;
    this.maxChars = options.maxChars ?? Infinity;
    this.preserveSystem = options.preserveSystem ?? true;
  }

  prune<T extends Message>(messages: T[]): PruneResult<T> {
    if (messages.length === 0) {
      return { messages: [], prunedCount: 0, totalChars: 0 };
    }

    // 分离 system 消息
    let systemMsg: T | undefined;
    let body: T[];

    if (this.preserveSystem && messages[0].role === 'system') {
      systemMsg = messages[0];
      body = messages.slice(1);
    } else {
      body = [...messages];
    }

    const original = [...body];

    // 按条数裁剪
    if (isFinite(this.maxMessages) && body.length > this.maxMessages) {
      body = body.slice(body.length - this.maxMessages);
    }

    // 按字符数裁剪（从头移除，直到总字符数满足条件）
    if (isFinite(this.maxChars)) {
      while (body.length > 0) {
        const total = body.reduce((s, m) => s + charLen(m), 0);
        if (total <= this.maxChars) break;
        body = body.slice(1);
      }
    }

    // 重新拼接 system 消息
    const result: T[] = systemMsg ? [systemMsg, ...body] : body;
    const prunedCount = original.length - body.length;
    const totalChars = result.reduce((s, m) => s + charLen(m), 0);

    return { messages: result, prunedCount, totalChars };
  }
}
