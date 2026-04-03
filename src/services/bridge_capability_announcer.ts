interface AnnouncerConfig {
  tools: string[];
  platform: string;
  cwd: string;
  version: string;
}

interface Announcement {
  type: 'capabilities';
  tools: string[];
  platform: string;
  cwd: string;
  version: string;
}

export class BridgeCapabilityAnnouncer {
  private tools: Set<string>;
  private platform: string;
  private cwd: string;
  private version: string;

  constructor(config: AnnouncerConfig) {
    this.tools = new Set(config.tools);
    this.platform = config.platform;
    this.cwd = config.cwd;
    this.version = config.version;
  }

  buildAnnouncement(): Announcement {
    return {
      type: 'capabilities',
      tools: Array.from(this.tools),
      platform: this.platform,
      cwd: this.cwd,
      version: this.version,
    };
  }

  addTool(tool: string): void {
    this.tools.add(tool);
  }

  removeTool(tool: string): void {
    this.tools.delete(tool);
  }

  updateCwd(cwd: string): void {
    this.cwd = cwd;
  }
}
