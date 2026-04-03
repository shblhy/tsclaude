/**
 * StateMachine - 有限状态机
 *
 * 通用的有限状态机（FSM）实现，支持状态转换定义、
 * 守卫条件和转换动作，适用于工作流、连接状态管理等场景。
 */

export interface Transition<S extends string, E extends string> {
  from: S;
  event: E;
  to: S;
  guard?: () => boolean;
  action?: (from: S, to: S, event: E) => void;
}

export class StateMachine<S extends string, E extends string> {
  private current: S;
  private readonly transitions: Transition<S, E>[];
  private history: { from: S; to: S; event: E }[] = [];

  constructor(initialState: S, transitions: Transition<S, E>[]) {
    this.current = initialState;
    this.transitions = transitions;
  }

  /** 获取当前状态 */
  getState(): S {
    return this.current;
  }

  /** 触发事件，返回是否成功转换 */
  dispatch(event: E): boolean {
    const transition = this.transitions.find(
      t => t.from === this.current && t.event === event
    );

    if (!transition) return false;
    if (transition.guard && !transition.guard()) return false;

    const from = this.current;
    this.current = transition.to;
    this.history.push({ from, to: transition.to, event });
    transition.action?.(from, transition.to, event);
    return true;
  }

  /** 检查是否可以触发指定事件 */
  can(event: E): boolean {
    return this.transitions.some(
      t => t.from === this.current && t.event === event &&
           (!t.guard || t.guard())
    );
  }

  /** 获取当前状态下所有可触发的事件 */
  availableEvents(): E[] {
    return this.transitions
      .filter(t => t.from === this.current && (!t.guard || t.guard()))
      .map(t => t.event);
  }

  /** 获取转换历史 */
  getHistory(): { from: S; to: S; event: E }[] {
    return [...this.history];
  }

  /** 重置到初始状态并清空历史 */
  reset(state: S): void {
    this.current = state;
    this.history = [];
  }
}
