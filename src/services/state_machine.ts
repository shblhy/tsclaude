/**
 * StateMachine - 有限状态机
 *
 * 基于转换表的状态机，支持事件驱动转换和过渡回调。
 */

export interface Transition<S extends string, E extends string> {
  from: S;
  event: E;
  to: S;
}

export interface StateMachineOptions<S extends string, E extends string> {
  onTransition?: (from: S, event: E, to: S) => void;
}

export class StateMachine<S extends string, E extends string> {
  private state: S;

  constructor(
    initial: S,
    private readonly transitions: Transition<S, E>[],
    private readonly options: StateMachineOptions<S, E> = {}
  ) {
    this.state = initial;
  }

  current(): S {
    return this.state;
  }

  canSend(event: E): boolean {
    return this.findTransition(event) !== undefined;
  }

  send(event: E): boolean {
    const transition = this.findTransition(event);
    if (!transition) return false;
    const prev = this.state;
    this.state = transition.to;
    this.options.onTransition?.(prev, event, this.state);
    return true;
  }

  private findTransition(event: E): Transition<S, E> | undefined {
    return this.transitions.find((t) => t.from === this.state && t.event === event);
  }
}
