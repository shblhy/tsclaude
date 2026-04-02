/**
 * 第1层：基础设施层 - Server-Sent Events 解析器
 *
 * 解析 SSE 流式数据：
 * - 增量输入（支持分块 feed）
 * - 事件类型（event 字段）
 * - 多行 data 拼接
 * - 注释行忽略
 * - SSE 规范冒号后空格处理
 */

export interface SSEEvent {
  event: string;
  data: string;
}

export class SSEParser {
  private buffer = '';
  private currentEvent = '';
  private dataLines: string[] = [];
  private callback: (event: SSEEvent) => void;

  constructor(callback: (event: SSEEvent) => void) {
    this.callback = callback;
  }

  /** 增量输入数据 */
  feed(chunk: string): void {
    this.buffer += chunk;

    // 按行处理
    let nlIndex: number;
    while ((nlIndex = this.buffer.indexOf('\n')) !== -1) {
      const line = this.buffer.slice(0, nlIndex);
      this.buffer = this.buffer.slice(nlIndex + 1);
      this.processLine(line);
    }
  }

  /** 重置解析器状态 */
  reset(): void {
    this.buffer = '';
    this.currentEvent = '';
    this.dataLines = [];
  }

  private processLine(line: string): void {
    // 空行 = 事件分隔符
    if (line === '') {
      if (this.dataLines.length > 0 || this.currentEvent !== '') {
        this.callback({
          event: this.currentEvent,
          data: this.dataLines.join('\n'),
        });
      }
      this.currentEvent = '';
      this.dataLines = [];
      return;
    }

    // 注释行
    if (line.startsWith(':')) {
      return;
    }

    // 解析字段
    const colonIndex = line.indexOf(':');
    if (colonIndex === -1) {
      // 无冒号的行，字段名为整行，值为空
      return;
    }

    const field = line.slice(0, colonIndex);
    // SSE 规范：冒号后第一个空格被去除
    let value = line.slice(colonIndex + 1);
    if (value.startsWith(' ')) {
      value = value.slice(1);
    }

    switch (field) {
      case 'event':
        this.currentEvent = value;
        break;
      case 'data':
        this.dataLines.push(value);
        break;
      // id 和 retry 暂不处理
    }
  }
}
