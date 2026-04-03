/**
 * 第3层：服务层 - 流式响应处理器
 *
 * 核心职责：
 * - 解析 SSE 事件流
 * - 提取文本内容
 * - 处理事件类型
 */

export interface StreamEvent {
  type: string;
  data: any;
}

export interface TextDelta {
  type: string;
  text?: string;
}

export class StreamingResponseHandler {
  parseEvent(raw: string): StreamEvent | null {
    const lines = raw.split('\n');
    let eventType = '';
    let data = '';

    for (const line of lines) {
      if (line.startsWith('event: ')) {
        eventType = line.slice(7).trim();
      } else if (line.startsWith('data: ')) {
        data = line.slice(6).trim();
      }
    }

    if (!eventType || !data) {
      return null;
    }

    try {
      return {
        type: eventType,
        data: JSON.parse(data),
      };
    } catch {
      return null;
    }
  }

  extractText(delta: TextDelta): string {
    if (delta.type === 'text_delta' && delta.text) {
      return delta.text;
    }
    return '';
  }
}
