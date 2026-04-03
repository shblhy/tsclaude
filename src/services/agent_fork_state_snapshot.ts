/**
 * 第3层：服务层 - Agent Fork 状态快照
 *
 * 对应 Claude Code 的 Agent Fork 机制
 * 子 Agent 可以继承父进程的完整对话上下文
 * 支持快照捕获、恢复、差异计算
 */

interface Message {
  role: string;
  content: string;
}

interface SnapshotDiff {
  added: Message[];
}

export class AgentForkStateSnapshot {
  readonly agentId: string;
  readonly messages: Message[];
  readonly capturedAt: Date;
  readonly parentAgentId: string | null;

  private constructor(agentId: string, messages: Message[], parentAgentId: string | null = null) {
    this.agentId = agentId;
    this.messages = messages;
    this.capturedAt = new Date();
    this.parentAgentId = parentAgentId;
  }

  static capture(agentId: string, messages: Message[]): AgentForkStateSnapshot {
    return new AgentForkStateSnapshot(agentId, JSON.parse(JSON.stringify(messages)));
  }

  get messageCount(): number {
    return this.messages.length;
  }

  get isRoot(): boolean {
    return this.parentAgentId === null;
  }

  restore(): Message[] {
    return JSON.parse(JSON.stringify(this.messages));
  }

  forkFrom(childAgentId: string): AgentForkStateSnapshot {
    const child = new AgentForkStateSnapshot(childAgentId, JSON.parse(JSON.stringify(this.messages)), this.agentId);
    return child;
  }

  serialize(): string {
    return JSON.stringify({
      agentId: this.agentId,
      messages: this.messages,
      capturedAt: this.capturedAt.toISOString(),
      parentAgentId: this.parentAgentId,
    });
  }

  static deserialize(json: string): AgentForkStateSnapshot {
    const data = JSON.parse(json);
    const snapshot = new AgentForkStateSnapshot(data.agentId, data.messages, data.parentAgentId ?? null);
    return snapshot;
  }

  diff(currentMessages: Message[]): SnapshotDiff {
    const snapshotLen = this.messages.length;
    const added = currentMessages.slice(snapshotLen);
    return { added };
  }
}
