interface ServerConfig {
  transport: string;
}

interface ServerState {
  config: ServerConfig;
  healthy: boolean;
  lastError: string | undefined;
}

export class McpServerHealthProbe {
  private servers = new Map<string, ServerState>();

  registerServer(name: string, config: ServerConfig): void {
    this.servers.set(name, { config, healthy: false, lastError: undefined });
  }

  unregisterServer(name: string): void {
    this.servers.delete(name);
  }

  isRegistered(name: string): boolean {
    return this.servers.has(name);
  }

  markHealthy(name: string): void {
    const s = this.servers.get(name);
    if (s) { s.healthy = true; s.lastError = undefined; }
  }

  markUnhealthy(name: string, error: string): void {
    const s = this.servers.get(name);
    if (s) { s.healthy = false; s.lastError = error; }
  }

  isHealthy(name: string): boolean {
    return this.servers.get(name)?.healthy === true;
  }

  getLastError(name: string): string | undefined {
    return this.servers.get(name)?.lastError;
  }

  getTransport(name: string): string | undefined {
    return this.servers.get(name)?.config.transport;
  }

  get serverCount(): number {
    return this.servers.size;
  }

  get healthyServers(): string[] {
    const result: string[] = [];
    for (const [name, s] of this.servers) if (s.healthy) result.push(name);
    return result;
  }

  get unhealthyServers(): string[] {
    const result: string[] = [];
    for (const [name, s] of this.servers) if (!s.healthy) result.push(name);
    return result;
  }
}
