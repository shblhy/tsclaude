/**
 * 第3层：服务层 - StateMachine
 *
 * 核心职责：
 * - 有限状态机实现
 * - 状态转换和回调
 */

type Transitions = Record<string, Record<string, string>>;
type StateCallback = () => void;

export class StateMachine {
  private currentState: string;
  private transitions: Transitions;
  private enterCallbacks = new Map<string, StateCallback[]>();
  private exitCallbacks = new Map<string, StateCallback[]>();

  constructor(initialState: string, transitions: Transitions) {
    this.currentState = initialState;
    this.transitions = transitions;
  }

  getState(): string {
    return this.currentState;
  }

  canTransition(event: string): boolean {
    return this.transitions[this.currentState]?.[event] !== undefined;
  }

  transition(event: string): void {
    const nextState = this.transitions[this.currentState]?.[event];

    if (!nextState) {
      throw new Error(
        `Invalid transition: ${event} from state ${this.currentState}`
      );
    }

    this.callExitCallbacks(this.currentState);
    this.currentState = nextState;
    this.callEnterCallbacks(nextState);
  }

  onEnter(state: string, callback: StateCallback): void {
    if (!this.enterCallbacks.has(state)) {
      this.enterCallbacks.set(state, []);
    }
    this.enterCallbacks.get(state)!.push(callback);
  }

  onExit(state: string, callback: StateCallback): void {
    if (!this.exitCallbacks.has(state)) {
      this.exitCallbacks.set(state, []);
    }
    this.exitCallbacks.get(state)!.push(callback);
  }

  private callEnterCallbacks(state: string): void {
    const callbacks = this.enterCallbacks.get(state);
    if (callbacks) {
      for (const callback of callbacks) {
        callback();
      }
    }
  }

  private callExitCallbacks(state: string): void {
    const callbacks = this.exitCallbacks.get(state);
    if (callbacks) {
      for (const callback of callbacks) {
        callback();
      }
    }
  }
}
