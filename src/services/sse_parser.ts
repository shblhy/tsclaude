/**
 * SSEParser - Server-Sent Events 流式解析器
 *
 * 解析 Claude API 等 SSE 格式的流式响应
 * 支持 event/data/id 字段解析，带缓冲区处理不完整块
 */

export interface SSEEvent {
  event?: string;
  data: string;
  id?: string;
}

export class SSEParser {
  private buffer: string = '';

  /** 解析输入块，返回完整事件列表 */
  parse(chunk: string): SSEEvent[] {
    this.buffer += chunk;
    const events: SSEEvent[] = [];

    // Split on double newline (event separator)
    const parts = this.buffer.split(/\n\n/);

    // Last part may be incomplete - keep in buffer
    this.buffer = parts.pop() ?? '';

    for (const part of parts) {
      if (!part.trim()) continue;
      const event = this.parseBlock(part);
      if (event) events.push(event);
    }

    return events;
  }

  /** 获取当前缓冲内容（未完成的事件） */
  getBuffer(): string {
    return this.buffer;
  }

  /** 检测是否为结束标记 */
  isDone(event: SSEEvent): boolean {
    return event.data === '[DONE]';
  }

  private parseBlock(block: string): SSEEvent | null {
    const lines = block.split('\n');
    let event: string | undefined;
    let id: string | undefined;
    const dataLines: string[] = [];

    for (const line of lines) {
      if (line.startsWith(':')) {
        // Comment line - ignore
        continue;
      }

      const colonIdx = line.indexOf(':');
      if (colonIdx === -1) continue;

      const field = line.slice(0, colonIdx).trim();
      // Value: strip exactly one leading space if present
      const rawValue = line.slice(colonIdx + 1);
      const value = rawValue.startsWith(' ') ? rawValue.slice(1) : rawValue;

      switch (field) {
        case 'event':
          event = value;
          break;
        case 'data':
          dataLines.push(value);
          break;
        case 'id':
          id = value;
          break;
      }
    }

    if (dataLines.length === 0) return null;

    return {
      event,
      data: dataLines.join('\n'),
      id,
    };
  }
}
