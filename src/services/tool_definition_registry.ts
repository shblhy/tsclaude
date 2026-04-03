/**
 * 第3层：业务逻辑层 - 工具定义注册表
 *
 * 核心职责：
 * - 注册工具定义
 * - 管理工具元数据
 * - 提供工具查询接口
 */

export interface ToolDefinition {
  name: string;
  description: string;
  inputSchema: any;
}

export class ToolDefinitionRegistry {
  private tools = new Map<string, ToolDefinition>();

  register(def: ToolDefinition): void {
    this.tools.set(def.name, def);
  }

  unregister(name: string): void {
    this.tools.delete(name);
  }

  has(name: string): boolean {
    return this.tools.has(name);
  }

  get(name: string): ToolDefinition | undefined {
    return this.tools.get(name);
  }

  listNames(): string[] {
    return Array.from(this.tools.keys());
  }

  getAll(): ToolDefinition[] {
    return Array.from(this.tools.values());
  }
}
