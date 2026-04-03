/**
 * 第3层：业务逻辑层 - 工具结果收集器
 *
 * 核心职责：
 * - 收集工具执行结果
 * - 按 tool_use_id 索引
 * - 过滤错误结果
 */

export interface ToolResult {
  toolUseId: string;
  content: string;
  isError: boolean;
}

export class ToolResultCollector {
  private results = new Map<string, ToolResult>();

  add(result: ToolResult): void {
    this.results.set(result.toolUseId, result);
  }

  get(toolUseId: string): ToolResult | undefined {
    return this.results.get(toolUseId);
  }

  has(toolUseId: string): boolean {
    return this.results.has(toolUseId);
  }

  getAll(): ToolResult[] {
    return Array.from(this.results.values());
  }

  getErrors(): ToolResult[] {
    return this.getAll().filter(r => r.isError);
  }

  clear(): void {
    this.results.clear();
  }
}
