/**
 * 第1层：基础设施层 - CorrelationContext
 *
 * 核心职责：
 * - 请求关联上下文
 * - 跨服务追踪
 * - 元数据传递
 */

export class CorrelationContext {
  private correlationId: string;
  private metadata = new Map<string, any>();

  constructor() {
    this.correlationId = this.generateId();
  }

  getId(): string {
    return this.correlationId;
  }

  setId(id: string): void {
    this.correlationId = id;
  }

  set(key: string, value: any): void {
    this.metadata.set(key, value);
  }

  get(key: string): any {
    return this.metadata.get(key);
  }

  export(): { correlationId: string; metadata: Record<string, any> } {
    return {
      correlationId: this.correlationId,
      metadata: Object.fromEntries(this.metadata),
    };
  }

  import(data: { correlationId: string; metadata: Record<string, any> }): void {
    this.correlationId = data.correlationId;
    this.metadata = new Map(Object.entries(data.metadata));
  }

  private generateId(): string {
    return `${Date.now()}-${Math.random().toString(36).slice(2)}`;
  }
}
