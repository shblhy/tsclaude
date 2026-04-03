export type McpTransport = "stdio" | "sse" | "websocket";

export interface McpServerEntry {
  name: string;
  transport: McpTransport;
  // stdio
  command?: string;
  args?: string[];
  env?: Record<string, string>;
  // sse/websocket
  url?: string;
}

function detectTransport(raw: Record<string, unknown>): McpTransport {
  if (raw.command) return "stdio";
  const url = raw.url as string | undefined;
  if (url?.startsWith("ws://") || url?.startsWith("wss://")) return "websocket";
  return "sse";
}

export class McpServerConfigParser {
  private _servers: Map<string, McpServerEntry> = new Map();

  parse(config: Record<string, unknown>): McpServerEntry[] {
    const mcpServers = config.mcpServers as Record<string, Record<string, unknown>> | undefined;
    if (!mcpServers) return [];
    const entries: McpServerEntry[] = [];
    for (const [name, raw] of Object.entries(mcpServers)) {
      const transport = detectTransport(raw);
      const entry: McpServerEntry = { name, transport };
      if (transport === "stdio") {
        entry.command = raw.command as string;
        entry.args = (raw.args as string[]) ?? [];
        if (raw.env) entry.env = raw.env as Record<string, string>;
      } else {
        entry.url = raw.url as string;
      }
      entries.push(entry);
    }
    return entries;
  }

  load(servers: McpServerEntry[]): void {
    for (const s of servers) {
      this._servers.set(s.name, s);
    }
  }

  getServer(name: string): McpServerEntry | null {
    return this._servers.get(name) ?? null;
  }

  serverNames(): string[] {
    return Array.from(this._servers.keys());
  }
}
