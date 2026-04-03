/**
 * ReplSessionManager - REPL 会话生命周期管理器
 *
 * 管理 REPL 会话的创建、状态转换和元数据
 */

export type ReplSessionState =
  | 'initializing'
  | 'active'
  | 'suspended'
  | 'terminated';

export type ReplSession = {
  id: string;
  state: ReplSessionState;
  messageCount: number;
  totalCost: number;
  createdAt: number;
};

let _sessionCounter = 0;

export class ReplSessionManager {
  private readonly _sessions = new Map<string, ReplSession>();
  private _activeId: string | null = null;

  create(): ReplSession {
    const id = `session-${++_sessionCounter}-${Date.now()}`;
    const session: ReplSession = {
      id,
      state: 'initializing',
      messageCount: 0,
      totalCost: 0,
      createdAt: Date.now(),
    };
    this._sessions.set(id, session);
    return session;
  }

  get(id: string): ReplSession | null {
    return this._sessions.get(id) ?? null;
  }

  activate(id: string): void {
    this._transition(id, 'active');
  }

  suspend(id: string): void {
    this._transition(id, 'suspended');
  }

  terminate(id: string): void {
    this._transition(id, 'terminated');
  }

  setActive(id: string): void {
    this._activeId = id;
  }

  activeId(): string | null {
    return this._activeId;
  }

  incrementMessages(id: string): void {
    const s = this._sessions.get(id);
    if (s) s.messageCount++;
  }

  addCost(id: string, cost: number): void {
    const s = this._sessions.get(id);
    if (s) s.totalCost += cost;
  }

  listActive(): ReplSession[] {
    return [...this._sessions.values()].filter(s => s.state !== 'terminated');
  }

  private _transition(id: string, state: ReplSessionState): void {
    const s = this._sessions.get(id);
    if (s) s.state = state;
  }
}
