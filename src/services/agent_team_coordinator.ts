/**
 * AgentTeamCoordinator
 *
 * 对应 Claude Code 的 Swarm 多团队协作机制
 * 管理多个 Agent 的团队注册、状态跟踪和结果汇总
 */
import * as crypto from 'node:crypto';

export enum AgentStatus {
  IDLE = 'IDLE',
  RUNNING = 'RUNNING',
  DONE = 'DONE',
  FAILED = 'FAILED',
}

export interface AgentRegistration {
  name: string;
  teamName: string;
}

interface AgentEntry extends AgentRegistration {
  id: string;
  status: AgentStatus;
  failureReason?: string;
}

export interface TeamSummary {
  total: number;
  idle: number;
  running: number;
  done: number;
  failed: number;
}

export class AgentTeamCoordinator {
  private readonly agents = new Map<string, AgentEntry>();

  registerAgent(reg: AgentRegistration): string {
    const id = crypto.randomUUID().slice(0, 8);
    this.agents.set(id, { ...reg, id, status: AgentStatus.IDLE });
    return id;
  }

  get agentCount(): number {
    return this.agents.size;
  }

  getAgent(id: string): AgentEntry | null {
    return this.agents.get(id) ?? null;
  }

  getStatus(id: string): AgentStatus | null {
    return this.agents.get(id)?.status ?? null;
  }

  setStatus(id: string, status: AgentStatus): void {
    const entry = this.agents.get(id);
    if (entry) entry.status = status;
  }

  markDone(id: string): void {
    this.setStatus(id, AgentStatus.DONE);
  }

  markFailed(id: string, reason: string): void {
    const entry = this.agents.get(id);
    if (entry) {
      entry.status = AgentStatus.FAILED;
      entry.failureReason = reason;
    }
  }

  agentsByTeam(teamName: string): AgentEntry[] {
    return [...this.agents.values()].filter((a) => a.teamName === teamName);
  }

  get teamNames(): string[] {
    return [...new Set([...this.agents.values()].map((a) => a.teamName))];
  }

  get allDone(): boolean {
    if (this.agents.size === 0) return true;
    return [...this.agents.values()].every(
      (a) => a.status === AgentStatus.DONE || a.status === AgentStatus.FAILED
    );
  }

  summary(): TeamSummary {
    const entries = [...this.agents.values()];
    return {
      total: entries.length,
      idle: entries.filter((a) => a.status === AgentStatus.IDLE).length,
      running: entries.filter((a) => a.status === AgentStatus.RUNNING).length,
      done: entries.filter((a) => a.status === AgentStatus.DONE).length,
      failed: entries.filter((a) => a.status === AgentStatus.FAILED).length,
    };
  }
}
