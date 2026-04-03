/**
 * 第3层：服务层 - 多 Agent 消息中继器
 *
 * 对应 Claude Code 的 Agent Swarm 架构中的消息传递
 * 支持点对点消息传递、广播，维护每个 Agent 的消息队列
 */

export interface RelayMessage {
  from: string;
  to: string;
  payload: unknown;
  timestamp: Date;
}

export class MultiAgentMessageRelay {
  private agents = new Set<string>();
  private queues = new Map<string, RelayMessage[]>();
  private _totalSent = 0;

  get agentIds(): string[] {
    return Array.from(this.agents);
  }

  get totalMessagesSent(): number {
    return this._totalSent;
  }

  registerAgent(id: string): void {
    this.agents.add(id);
    if (!this.queues.has(id)) {
      this.queues.set(id, []);
    }
  }

  unregisterAgent(id: string): void {
    this.agents.delete(id);
    this.queues.delete(id);
  }

  send(from: string, to: string, payload: unknown): void {
    if (!this.agents.has(from)) throw new Error(`Agent '${from}' not registered`);
    if (!this.agents.has(to)) throw new Error(`Agent '${to}' not registered`);
    const msg: RelayMessage = { from, to, payload, timestamp: new Date() };
    this.queues.get(to)!.push(msg);
    this._totalSent++;
  }

  broadcast(from: string, payload: unknown): void {
    for (const id of this.agents) {
      if (id !== from) {
        this.send(from, id, payload);
      }
    }
  }

  receive(agentId: string): RelayMessage[] {
    const queue = this.queues.get(agentId) ?? [];
    this.queues.set(agentId, []);
    return queue;
  }

  pendingCount(agentId: string): number {
    return this.queues.get(agentId)?.length ?? 0;
  }
}
