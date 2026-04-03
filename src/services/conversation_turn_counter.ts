/**
 * 第3层：服务层 - 对话轮次计数器
 *
 * 对应 Claude Code 内部对话轮次跟踪逻辑
 * 跟踪 user/assistant 交替轮数，统计多轮对话状态
 */

export type TurnRole = 'user' | 'assistant';

export interface TurnMetadata {
  hasToolUse?: boolean;
  [key: string]: unknown;
}

export interface TurnEntry {
  role: TurnRole;
  turnNumber: number;
  timestamp: number;
  metadata?: TurnMetadata;
}

export class ConversationTurnCounter {
  private _entries: TurnEntry[] = [];

  get turnCount(): number {
    return this._entries.length;
  }

  get currentTurnNumber(): number {
    return this._entries.length;
  }

  get lastRole(): TurnRole | null {
    if (this._entries.length === 0) return null;
    return this._entries[this._entries.length - 1].role;
  }

  get isAlternating(): boolean {
    for (let i = 1; i < this._entries.length; i++) {
      if (this._entries[i].role === this._entries[i - 1].role) return false;
    }
    return true;
  }

  get userTurns(): number {
    return this._entries.filter(e => e.role === 'user').length;
  }

  get assistantTurns(): number {
    return this._entries.filter(e => e.role === 'assistant').length;
  }

  get toolUseTurns(): number {
    return this._entries.filter(e => e.metadata?.hasToolUse === true).length;
  }

  get entries(): TurnEntry[] {
    return [...this._entries];
  }

  addTurn(role: TurnRole, metadata?: TurnMetadata): void {
    this._entries.push({
      role,
      turnNumber: this._entries.length + 1,
      timestamp: Date.now(),
      metadata,
    });
  }

  reset(): void {
    this._entries = [];
  }
}
