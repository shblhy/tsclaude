interface AgentInfo {
  pid: number;
  model?: string;
  [key: string]: unknown;
}

export class AgentSubprocessTracker {
  private agents = new Map<string, AgentInfo>();

  register(agentId: string, info: AgentInfo): void {
    this.agents.set(agentId, { ...info });
  }

  terminate(agentId: string): void {
    this.agents.delete(agentId);
  }

  terminateAll(): void {
    this.agents.clear();
  }

  isRunning(agentId: string): boolean {
    return this.agents.has(agentId);
  }

  getCount(): number {
    return this.agents.size;
  }

  getInfo(agentId: string): AgentInfo | null {
    return this.agents.get(agentId) ?? null;
  }

  listRunning(): string[] {
    return Array.from(this.agents.keys());
  }
}
