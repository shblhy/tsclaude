/**
 * MCPToolAdapter - MCP 工具适配器
 *
 * 将 MCP 服务器工具定义转换为 Claude API 工具格式
 * 对应 Claude Code 中 MCP 工具的命名规范和格式转换
 * 工具命名格式：mcp__{serverName}__{toolName}
 */

export interface MCPToolDefinition {
  name: string;
  description?: string;
  inputSchema?: Record<string, unknown>;
}

export interface APIToolFormat {
  name: string;
  description: string;
  input_schema: Record<string, unknown>;
}

const MCP_PREFIX = 'mcp__';
const MCP_SEPARATOR = '__';

export class MCPToolAdapter {
  constructor(private readonly serverName: string) {}

  /** 生成带服务器前缀的 MCP 工具名 */
  formatToolName(toolName: string): string {
    return `${MCP_PREFIX}${this.serverName}${MCP_SEPARATOR}${toolName}`;
  }

  /** 解析 MCP 工具名，返回 server 和 tool */
  parseToolName(name: string): { server: string; tool: string } | null {
    if (!name.startsWith(MCP_PREFIX)) return null;
    const rest = name.slice(MCP_PREFIX.length);
    const sepIdx = rest.indexOf(MCP_SEPARATOR);
    if (sepIdx === -1) return null;
    return {
      server: rest.slice(0, sepIdx),
      tool: rest.slice(sepIdx + MCP_SEPARATOR.length),
    };
  }

  /** 检测名称是否为 MCP 工具 */
  isMCPTool(name: string): boolean {
    return name.startsWith(MCP_PREFIX) && name.includes(MCP_SEPARATOR, MCP_PREFIX.length);
  }

  /** 提取工具名（不含服务器前缀），非 MCP 工具返回 null */
  extractToolName(name: string): string | null {
    const parsed = this.parseToolName(name);
    return parsed ? parsed.tool : null;
  }

  /** 转换单个 MCP 工具定义为 Claude API 格式 */
  toAPIFormat(def: MCPToolDefinition): APIToolFormat {
    return {
      name: this.formatToolName(def.name),
      description: def.description ?? '',
      input_schema: def.inputSchema ?? { type: 'object', properties: {} },
    };
  }

  /** 批量转换 MCP 工具定义 */
  toAPIFormatAll(defs: MCPToolDefinition[]): APIToolFormat[] {
    return defs.map(d => this.toAPIFormat(d));
  }
}
