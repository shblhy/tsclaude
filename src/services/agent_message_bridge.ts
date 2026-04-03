/**
 * AgentMessageBridge
 *
 * 对应 Claude Code Agent 子进程之间的消息路由系统。
 * 支持父/子 Agent 之间的单播和广播通信。
 */

export interface AgentMessage {
  from: string;
  to?: string;
  content: string;
  timestamp?: number;
}

interface SendOptions extends AgentMessage {
  to: string;
}

interface BroadcastOptions {
  from: string;
  content: string;
}

export class AgentMessageBridge {
  private readonly agents = new Set<string>();
  private readonly inboxes = new Map<string, AgentMessage[]>();

  /** 注册 Agent */
  register(agentId: string): void {
    if (this.agents.has(agentId)) return;
    this.agents.add(agentId);
    this.inboxes.set(agentId, []);
  }

  /** 注销 Agent */
  unregister(agentId: string): void {
    this.agents.delete(agentId);
    this.inboxes.delete(agentId);
  }

  /** 是否已注册 */
  isRegistered(agentId: string): boolean {
    return this.agents.has(agentId);
  }

  /** 已注册的 Agent 列表 */
  registeredAgents(): string[] {
    return [...this.agents];
  }

  /** 发送消息到指定 Agent */
  send(msg: SendOptions): void {
    const inbox = this.inboxes.get(msg.to);
    if (!inbox) return;
    inbox.push({ ...msg, timestamp: msg.timestamp ?? Date.now() });
  }

  /** 广播消息到所有 Agent（排除发送者） */
  broadcast(opts: BroadcastOptions): void {
    for (const agentId of this.agents) {
      if (agentId === opts.from) continue;
      const inbox = this.inboxes.get(agentId);
      if (inbox) {
        inbox.push({ from: opts.from, to: agentId, content: opts.content, timestamp: Date.now() });
      }
    }
  }

  /** 读取并清空指定 Agent 的收件箱 */
  receive(agentId: string): AgentMessage[] {
    const inbox = this.inboxes.get(agentId);
    if (!inbox) return [];
    const msgs = [...inbox];
    inbox.length = 0;
    return msgs;
  }

  /** 所有收件箱中待处理的消息总数 */
  messageCount(): number {
    let count = 0;
    for (const inbox of this.inboxes.values()) {
      count += inbox.length;
    }
    return count;
  }

  /** 清空所有收件箱 */
  clear(): void {
    for (const inbox of this.inboxes.values()) {
      inbox.length = 0;
    }
  }
}
