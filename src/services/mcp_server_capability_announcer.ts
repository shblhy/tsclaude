interface ToolDefinition {
  name: string;
  description: string;
}

interface ServerAnnouncement {
  name: string;
  version: string;
  tools: ToolDefinition[];
}

interface InitializeResponse {
  protocolVersion: string;
  serverInfo: { name: string; version: string };
  capabilities: { tools: { listChanged: boolean } };
}

export class McpServerCapabilityAnnouncer {
  private tools = new Map<string, ToolDefinition>();
  private readonly PROTOCOL_VERSION = '2024-11-05';

  constructor(private name: string, private version: string) {}

  registerTool(name: string, description: string): void {
    this.tools.set(name, { name, description });
  }

  hasTool(name: string): boolean {
    return this.tools.has(name);
  }

  getToolCount(): number {
    return this.tools.size;
  }

  announce(): ServerAnnouncement {
    return {
      name: this.name,
      version: this.version,
      tools: Array.from(this.tools.values()),
    };
  }

  buildInitializeResponse(): InitializeResponse {
    return {
      protocolVersion: this.PROTOCOL_VERSION,
      serverInfo: { name: this.name, version: this.version },
      capabilities: { tools: { listChanged: true } },
    };
  }
}
