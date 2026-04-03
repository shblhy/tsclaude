/**
 * 第3层：业务逻辑层 - 工具编排器
 *
 * 核心职责：
 * - 注册和管理工具处理器
 * - 执行工具调用
 * - 支持批量执行
 */

export interface ToolCall {
  id: string;
  name: string;
  input: any;
}

type ToolHandler = (input: any) => Promise<any>;

export class ToolOrchestrator {
  private handlers = new Map<string, ToolHandler>();

  register(name: string, handler: ToolHandler): void {
    this.handlers.set(name, handler);
  }

  hasHandler(name: string): boolean {
    return this.handlers.has(name);
  }

  async execute(call: ToolCall): Promise<any> {
    const handler = this.handlers.get(call.name);
    if (!handler) throw new Error(`Tool not found: ${call.name}`);
    return handler(call.input);
  }

  async executeAll(calls: ToolCall[]): Promise<any[]> {
    return Promise.all(calls.map(c => this.execute(c)));
  }
}
