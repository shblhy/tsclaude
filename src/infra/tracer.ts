/**
 * 第1层：基础设施层 - Tracer
 *
 * 核心职责：
 * - 分布式追踪
 * - Span 管理
 * - 调用链追踪
 */

export class Span {
  spanId: string;
  parentId?: string;
  name: string;
  startTime: number;
  endTime?: number;
  duration?: number;
  tags: Record<string, any> = {};

  constructor(name: string, parentId?: string) {
    this.spanId = Math.random().toString(36).slice(2);
    this.name = name;
    this.parentId = parentId;
    this.startTime = Date.now();
  }

  setTag(key: string, value: any): void {
    this.tags[key] = value;
  }

  finish(): void {
    this.endTime = Date.now();
    this.duration = this.endTime - this.startTime;
  }
}

export class Tracer {
  private spans: Span[] = [];

  startSpan(name: string, parentId?: string): Span {
    const span = new Span(name, parentId);
    this.spans.push(span);
    return span;
  }

  export(): Span[] {
    return this.spans.filter(s => s.endTime !== undefined);
  }
}
