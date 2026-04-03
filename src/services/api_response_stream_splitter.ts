/**
 * 第3层：业务逻辑层 - API 流式响应分割器
 *
 * 将 Anthropic API 的 SSE（Server-Sent Events）原始字节流分割为
 * 独立的结构化事件对象，处理跨 chunk 的不完整事件。
 *
 * 对应 Claude Code 中 sseParser.ts 的流分割逻辑。
 */

export interface ParsedStreamEvent {
  /** SSE event 字段，若无则为 null */
  type: string | null;
  /** 解析后的 data JSON 对象 */
  data: unknown;
}

export class ApiResponseStreamSplitter {
  private buffer: string = '';
  private _totalEvents: number = 0;
  private _errorCount: number = 0;

  /** 推入原始 chunk，返回本次解析出的完整事件列表 */
  push(chunk: string): ParsedStreamEvent[] {
    this.buffer += chunk;
    const events: ParsedStreamEvent[] = [];

    // SSE 事件以双换行符 \n\n 分隔
    const parts = this.buffer.split('\n\n');
    // 最后一个部分可能不完整，留在 buffer
    this.buffer = parts.pop() ?? '';

    for (const part of parts) {
      if (!part.trim()) continue;
      const event = this.parsePart(part);
      if (event !== null) {
        events.push(event);
        this._totalEvents++;
      }
    }

    return events;
  }

  /** 返回剩余 buffer 内容并清空（用于连接关闭时处理残余数据） */
  flush(): string {
    const remaining = this.buffer;
    this.buffer = '';
    return remaining;
  }

  /** 当前 buffer 中未处理的字节数 */
  get bufferedBytes(): number {
    return this.buffer.length;
  }

  /** 累计成功解析的事件数 */
  get totalEvents(): number {
    return this._totalEvents;
  }

  /** 累计解析错误数（data 字段 JSON 无效） */
  get errorCount(): number {
    return this._errorCount;
  }

  private parsePart(part: string): ParsedStreamEvent | null {
    let eventType: string | null = null;
    let dataLine: string | null = null;

    for (const line of part.split('\n')) {
      if (line.startsWith('event: ')) {
        eventType = line.slice(7).trim();
      } else if (line.startsWith('data: ')) {
        dataLine = line.slice(6);
      }
    }

    if (dataLine === null) return null;

    try {
      const data = JSON.parse(dataLine);
      return { type: eventType, data };
    } catch {
      this._errorCount++;
      return null;
    }
  }
}
