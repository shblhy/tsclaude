interface Options {
  staleThresholdMs?: number;
}

interface AgentRecord {
  registeredAt: number;
  lastHeartbeat: number | null;
}

export class AgentHeartbeatMonitor {
  private agents = new Map<string, AgentRecord>();
  private readonly staleThresholdMs: number;

  constructor(options: Options = {}) {
    this.staleThresholdMs = options.staleThresholdMs ?? 30000;
  }

  register(id: string): void {
    this.agents.set(id, { registeredAt: Date.now(), lastHeartbeat: null });
  }

  deregister(id: string): void {
    this.agents.delete(id);
  }

  recordHeartbeat(id: string): void {
    const rec = this.agents.get(id);
    if (rec) rec.lastHeartbeat = Date.now();
  }

  isAlive(id: string): boolean {
    return this.agents.has(id);
  }

  lastHeartbeatAt(id: string): number | null {
    return this.agents.get(id)?.lastHeartbeat ?? null;
  }

  isStale(id: string): boolean {
    const rec = this.agents.get(id);
    if (!rec) return false;
    const last = rec.lastHeartbeat ?? rec.registeredAt;
    return Date.now() - last >= this.staleThresholdMs;
  }

  staleAgents(): string[] {
    return [...this.agents.keys()].filter(id => this.isStale(id));
  }

  aliveAgents(): string[] {
    return [...this.agents.keys()].filter(id => !this.isStale(id));
  }

  agentCount(): number {
    return this.agents.size;
  }

  clear(): void {
    this.agents.clear();
  }
}
