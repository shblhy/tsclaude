/**
 * 第4层：工具层 - 基础接口定义
 *
 * 对应 Claude Code 的 Tool.ts
 * 统一工具接口 + PermissionRequest 类型
 */

export interface ToolResult {
  content: string;
  isError: boolean;
}

/** 统一工具接口，所有工具必须实现 */
export interface Tool {
  readonly name: string;
  readonly description: string;
  readonly inputSchema: object;
  execute(input: Record<string, unknown>): ToolResult | Promise<ToolResult>;
  isReadOnly(): boolean;
  isConcurrencySafe(): boolean;
  /** 可选：为权限对话框提供详细操作描述（含 diff 等） */
  describeAction?(input: Record<string, unknown>): string;
}

/**
 * 权限请求对象
 * 在 AsyncGenerator 流中混入，暂停工具执行等待 UI 层用户决策
 * 对应 Claude Code 的 PermissionDialog 触发机制
 */
export class PermissionRequest {
  constructor(
    public readonly id: string,
    public readonly toolName: string,
    public readonly description: string,
  ) {}
}
