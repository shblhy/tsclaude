/**
 * 第3层：服务层 - 会话状态管理
 *
 * 对应 Claude Code 的 sessionState.ts
 * 管理会话的运行状态：idle | running | requires_action
 */

export type SessionState = 'idle' | 'running' | 'requires_action';

export interface RequiresActionDetails {
  tool_name: string;
  action_description: string;
  tool_use_id: string;
  input?: Record<string, unknown>;
}

type StateChangeListener = (state: SessionState, details?: RequiresActionDetails) => void;

export class SessionManager {
  private currentState: SessionState = 'idle';
  private pendingAction: RequiresActionDetails | null = null;
  private listeners: StateChangeListener[] = [];

  getState(): SessionState {
    return this.currentState;
  }

  getPendingAction(): RequiresActionDetails | null {
    return this.pendingAction;
  }

  setState(state: SessionState, details?: RequiresActionDetails): void {
    this.currentState = state;

    if (state === 'requires_action' && details) {
      this.pendingAction = details;
    } else if (state === 'idle') {
      this.pendingAction = null;
    }

    this.notifyListeners(state, details);
  }

  onStateChange(listener: StateChangeListener): () => void {
    this.listeners.push(listener);
    return () => {
      this.listeners = this.listeners.filter(l => l !== listener);
    };
  }

  private notifyListeners(state: SessionState, details?: RequiresActionDetails): void {
    for (const listener of this.listeners) {
      listener(state, details);
    }
  }
}
