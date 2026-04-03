/**
 * AgentSwarmCoordinator - Agent Swarm 协调器
 *
 * 管理多个 agent 的注册、状态跟踪和任务分发
 */

export type AgentTask = {
  id: string;
  payload: unknown;
};

export type AgentDef = {
  id: string;
  capabilities: string[];
  execute: (task: AgentTask) => Promise<string>;
};

type AgentStatus = 'idle' | 'busy' | 'error';

type AgentEntry = {
  def: AgentDef;
  status: AgentStatus;
  activeCount: number;
};

export class AgentSwarmCoordinator {
  private readonly _agents = new Map<string, AgentEntry>();
  private readonly _maxConcurrent: number;

  constructor(opts: { maxConcurrent: number } = { maxConcurrent: 3 }) {
    this._maxConcurrent = opts.maxConcurrent;
  }

  register(def: AgentDef): void {
    this._agents.set(def.id, { def, status: 'idle', activeCount: 0 });
  }

  unregister(id: string): void {
    this._agents.delete(id);
  }

  getAgent(id: string): AgentDef | null {
    return this._agents.get(id)?.def ?? null;
  }

  getStatus(id: string): AgentStatus | null {
    return this._agents.get(id)?.status ?? null;
  }

  listAgents(): AgentDef[] {
    return [...this._agents.values()].map(e => e.def);
  }

  findByCapability(capability: string): AgentDef[] {
    return [...this._agents.values()]
      .filter(e => e.def.capabilities.includes(capability))
      .map(e => e.def);
  }

  activeCount(): number {
    return [...this._agents.values()].filter(e => e.activeCount > 0).length;
  }

  async assign(agentId: string, task: AgentTask): Promise<string> {
    const entry = this._agents.get(agentId);
    if (!entry) throw new Error(`Agent '${agentId}' not found`);

    entry.activeCount++;
    entry.status = 'busy';

    try {
      const result = await entry.def.execute(task);
      return result;
    } finally {
      entry.activeCount--;
      if (entry.activeCount === 0) entry.status = 'idle';
    }
  }

  async dispatch(capability: string, task: AgentTask): Promise<string> {
    const candidates = this.findByCapability(capability);
    if (candidates.length === 0) {
      throw new Error(`No capable agent found for capability '${capability}'`);
    }

    // Pick least busy
    let best: AgentDef | null = null;
    let minActive = Infinity;
    for (const def of candidates) {
      const entry = this._agents.get(def.id)!;
      if (entry.activeCount < minActive) {
        minActive = entry.activeCount;
        best = def;
      }
    }

    return this.assign(best!.id, task);
  }
}
