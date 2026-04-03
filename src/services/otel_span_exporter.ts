/**
 * OtelSpanExporter - OpenTelemetry Span 导出器
 *
 * 收集工具调用、API 请求等操作产生的 OTel span，
 * 批量导出（flush）到外部遥测后端（如 OTLP endpoint）。
 * 对应 Claude Code 遥测子系统中的 span 收集和发送逻辑。
 */

export interface OtelSpan {
  name: string;
  traceId: string;
  spanId: string;
  duration: number;
  attributes?: Record<string, string | number | boolean>;
}

export class OtelSpanExporter {
  private buffer: OtelSpan[] = [];

  /** 将 span 加入缓冲区 */
  addSpan(span: OtelSpan): void {
    this.buffer.push(span);
  }

  /** 导出所有缓冲 span 并清空缓冲区 */
  export(): OtelSpan[] {
    const spans = [...this.buffer];
    this.buffer = [];
    return spans;
  }

  /** 将单个 span 格式化为文本行（用于调试/日志） */
  formatSpan(span: OtelSpan): string {
    return `[${span.traceId}/${span.spanId}] ${span.name} ${span.duration}ms`;
  }

  /** 缓冲区大小 */
  bufferSize(): number {
    return this.buffer.length;
  }

  /** 缓冲区内所有 span 的总耗时 */
  totalDuration(): number {
    return this.buffer.reduce((sum, s) => sum + s.duration, 0);
  }

  /** 按名称前缀过滤缓冲区内的 span */
  filterByName(prefix: string): OtelSpan[] {
    return this.buffer.filter(s => s.name.startsWith(prefix));
  }
}
