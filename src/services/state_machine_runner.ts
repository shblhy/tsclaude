/**
 * StateMachineRunner - 有限状态机运行器
 *
 * 实现有限状态机（Finite State Machine, FSM）。
 * 支持状态转换定义、事件驱动迁移和转换回调。
 */

export interface Transition {
  from: string;
  event: string;
  to: string;
}

export interface StateMachineConfig {
  initial: string;
  transitions: Transition[];
}

type TransitionCallback = (from: string, event: string, to: string) => void;

export class StateMachineRunner {
  private state: string;
  private transitions: Transition[];
  private callbacks: TransitionCallback[] = [];

  constructor(config: StateMachineConfig) {
    this.state = config.initial;
    this.transitions = [...config.transitions];
  }

  /** 获取当前状态 */
  current(): string {
    return this.state;
  }

  /** 发送事件触发转换 */
  send(event: string): void {
    const transition = this.transitions.find(
      t => t.from === this.state && t.event === event,
    );
    if (!transition) {
      throw new Error(`Invalid transition: state="${this.state}" event="${event}"`);
    }
    const from = this.state;
    this.state = transition.to;
    for (const cb of this.callbacks) {
      cb(from, event, this.state);
    }
  }

  /** 检查当前状态是否可接受该事件 */
  canSend(event: string): boolean {
    return this.transitions.some(t => t.from === this.state && t.event === event);
  }

  /** 获取当前状态下所有有效事件 */
  getAvailableEvents(): string[] {
    return this.transitions
      .filter(t => t.from === this.state)
      .map(t => t.event);
  }

  /** 注册转换回调 */
  onTransition(callback: TransitionCallback): void {
    this.callbacks.push(callback);
  }
}
