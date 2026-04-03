/**
 * 第3层：业务逻辑层 - 代理生成器
 *
 * 核心职责：
 * - 生成和管理代理实例
 * - 跟踪代理状态
 * - 支持工具继承
 */

import { randomBytes } from 'crypto';

export interface AgentConfig {
  type: string;
  maxTurns: number;
  tools?: string[];
  inheritTools?: boolean;
}

export interface AgentInstance {
  id: string;
  config: AgentConfig;
  status: 'active' | 'terminated';
  spawnedAt: number;
}

export class AgentSpawner {
  private agents = new Map<string, AgentInstance>();

  spawn(config: AgentConfig): string {
    const id = `agent_${randomBytes(6).toString('hex')}`;
    this.agents.set(id, {
      id,
      config,
      status: 'active',
      spawnedAt: Date.now(),
    });
    return id;
  }

  getAgent(id: string): AgentInstance | undefined {
    return this.agents.get(id);
  }

  listActive(): AgentInstance[] {
    return Array.from(this.agents.values()).filter(a => a.status === 'active');
  }

  terminate(id: string): void {
    const agent = this.agents.get(id);
    if (agent) agent.status = 'terminated';
  }
}
