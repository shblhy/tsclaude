/**
 * AgentStatusReporter - Agent 状态报告聚合器
 *
 * 聚合多个并发 Agent 的状态，生成可读性报告
 * 对应 Claude Code 中 Agent Swarm 任务进度监控逻辑
 */

export type AgentState = 'pending' | 'running' | 'completed' | 'failed';

export interface AgentStatus {
  id: string;
  task: string;
  state: AgentState;
  message: string;
  updatedAt: Date;
}

export interface AggregateStats {
  pending: number;
  running: number;
  completed: number;
  failed: number;
}

export interface AgentStatusReporterOptions {
  stuckThresholdMs?: number;
}

export class AgentStatusReporter {
  private agents = new Map<string, AgentStatus>();
  private readonly stuckThresholdMs: number;

  constructor(options: AgentStatusReporterOptions = {}) {
    this.stuckThresholdMs = options.stuckThresholdMs ?? 30_000;
  }

  registerAgent(id: string, task: string): void {
    this.agents.set(id, {
      id,
      task,
      state: 'pending',
      message: '',
      updatedAt: new Date(),
    });
  }

  updateAgent(id: string, state: AgentState, message: string): void {
    const agent = this.agents.get(id);
    if (!agent) return;
    agent.state = state;
    agent.message = message;
    agent.updatedAt = new Date();
  }

  completeAgent(id: string, success: boolean, message: string): void {
    this.updateAgent(id, success ? 'completed' : 'failed', message);
  }

  getAgentStatus(id: string): AgentStatus | null {
    return this.agents.get(id) ?? null;
  }

  getAgentCount(): number {
    return this.agents.size;
  }

  getRunningAgents(): AgentStatus[] {
    return [...this.agents.values()].filter(a => a.state === 'running');
  }

  generateReport(): string {
    if (this.agents.size === 0) return 'No agents registered.';
    const lines: string[] = [];
    for (const a of this.agents.values()) {
      const icon = { pending: '⏳', running: '▶', completed: '✓', failed: '✗' }[a.state] ?? '?';
      lines.push(`${icon} [${a.id}] ${a.task} — ${a.state}${a.message ? ': ' + a.message : ''}`);
    }
    return lines.join('\n');
  }

  getAggregateStats(): AggregateStats {
    const stats: AggregateStats = { pending: 0, running: 0, completed: 0, failed: 0 };
    for (const a of this.agents.values()) {
      stats[a.state]++;
    }
    return stats;
  }

  reset(): void {
    this.agents.clear();
  }
}
