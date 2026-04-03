/**
 * StateMachineBuilder - 有限状态机（FSM）构建器
 *
 * 支持：
 * - 声明式定义状态和转换
 * - 触发事件驱动状态转换
 * - 进入/离开状态钩子
 * - 非法转换保护
 */

export type StateHook = () => void;

export interface Transition<S extends string, E extends string> {
  from: S;
  event: E;
  to: S;
  onTransition?: () => void;
}

export interface StateConfig {
  onEnter?: StateHook;
  onExit?: StateHook;
}

export class StateMachineBuilder<S extends string, E extends string> {
  private transitions: Transition<S, E>[] = [];
  private stateConfigs = new Map<S, StateConfig>();
  private initialState!: S;

  setInitialState(state: S): this {
    this.initialState = state;
    return this;
  }

  addTransition(t: Transition<S, E>): this {
    this.transitions.push(t);
    return this;
  }

  configureState(state: S, config: StateConfig): this {
    this.stateConfigs.set(state, config);
    return this;
  }

  build(): StateMachine<S, E> {
    return new StateMachine<S, E>(
      this.initialState,
      this.transitions,
      this.stateConfigs
    );
  }
}

export class StateMachine<S extends string, E extends string> {
  private current: S;

  constructor(
    initialState: S,
    private readonly transitions: Transition<S, E>[],
    private readonly stateConfigs: Map<S, StateConfig>
  ) {
    this.current = initialState;
    this.stateConfigs.get(initialState)?.onEnter?.();
  }

  /** 触发事件，返回是否成功转换 */
  send(event: E): boolean {
    const t = this.transitions.find(
      tr => tr.from === this.current && tr.event === event
    );
    if (!t) return false;

    this.stateConfigs.get(this.current)?.onExit?.();
    t.onTransition?.();
    this.current = t.to;
    this.stateConfigs.get(this.current)?.onEnter?.();
    return true;
  }

  getState(): S {
    return this.current;
  }

  /** 检查从当前状态是否可触发某事件 */
  can(event: E): boolean {
    return this.transitions.some(
      t => t.from === this.current && t.event === event
    );
  }

  /** 获取当前状态下可触发的所有事件 */
  availableEvents(): E[] {
    return this.transitions
      .filter(t => t.from === this.current)
      .map(t => t.event);
  }
}
