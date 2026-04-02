/**
 * 第1层：基础设施层 - StateMachine
 *
 * 核心职责：
 * - 状态机实现
 * - 管理状态转换
 * - 支持转换回调
 * - 验证转换有效性
 */

export class StateMachine {
  private state: string;
  private transitions: Map<string, Map<string, string>> = new Map();
  private callback?: (from: string, event: string, to: string) => void;

  constructor(initialState: string) {
    this.state = initialState;
  }

  addTransition(from: string, event: string, to: string): void {
    if (!this.transitions.has(from)) {
      this.transitions.set(from, new Map());
    }
    this.transitions.get(from)!.set(event, to);
  }

  transition(event: string): void {
    const nextState = this.transitions.get(this.state)?.get(event);
    if (!nextState) {
      throw new Error(`Invalid transition: ${this.state} -> ${event}`);
    }
    const from = this.state;
    this.state = nextState;
    if (this.callback) {
      this.callback(from, event, nextState);
    }
  }

  canTransition(event: string): boolean {
    return this.transitions.get(this.state)?.has(event) ?? false;
  }

  getState(): string {
    return this.state;
  }

  onTransition(callback: (from: string, event: string, to: string) => void): void {
    this.callback = callback;
  }
}
