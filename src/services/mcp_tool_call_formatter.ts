const MCP_PREFIX = "mcp__";
const SEP = "__";

export interface McpToolDescription {
  name: string;
  description: string;
  inputSchema: unknown;
}

export interface McpToolResult {
  isError: boolean;
  content: Array<{ type: string; text: string }>;
}

export class McpToolCallFormatter {
  formatToolName(server: string, tool: string): string {
    return `${MCP_PREFIX}${server}${SEP}${tool}`;
  }

  parseToolName(name: string): { server: string; tool: string } | null {
    if (!name.startsWith(MCP_PREFIX)) return null;
    const rest = name.slice(MCP_PREFIX.length);
    const idx = rest.indexOf(SEP);
    if (idx === -1) return null;
    return { server: rest.slice(0, idx), tool: rest.slice(idx + SEP.length) };
  }

  isMcpTool(name: string): boolean {
    return name.startsWith(MCP_PREFIX);
  }

  formatInput(input: unknown): string {
    return JSON.stringify(input);
  }

  parseResult(raw: string): unknown {
    return JSON.parse(raw);
  }

  formatError(message: string): McpToolResult {
    return {
      isError: true,
      content: [{ type: "text", text: message }],
    };
  }

  buildToolDescription(
    server: string,
    schema: { name: string; description: string; inputSchema: unknown }
  ): McpToolDescription {
    return {
      name: this.formatToolName(server, schema.name),
      description: schema.description,
      inputSchema: schema.inputSchema,
    };
  }

  extractServerName(name: string): string | null {
    const parsed = this.parseToolName(name);
    return parsed ? parsed.server : null;
  }
}
