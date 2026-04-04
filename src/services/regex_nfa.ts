/**
 * Regex NFA - Thompson's construction subset simulation.
 * Supports: literals, . (any char), * (zero or more), + (one or more), ? (zero or one).
 */

interface State {
  id: number;
  type: "literal" | "any" | "split" | "match";
  ch?: string;
  out1?: number;
  out2?: number;
}

export class RegexNFA {
  private states: State[];
  private startId: number;
  private matchId: number;

  constructor(pattern: string) {
    this.states = [];
    this.matchId = -1;
    this.startId = this.compile(pattern);
  }

  private newState(s: Partial<State>): number {
    const id = this.states.length;
    this.states.push({ id, type: "literal", ...s } as State);
    return id;
  }

  /** Compile pattern to NFA using Thompson's construction. Returns start state id. */
  private compile(pattern: string): number {
    // We'll use a simple fragment-based approach
    // Each fragment has a start and a set of dangling outputs
    type Frag = { start: number; outs: number[] };

    const stack: Frag[] = [];

    const patch = (outs: number[], next: number) => {
      for (const s of outs) {
        const state = this.states[s >> 1];
        if (s & 1) state.out2 = next;
        else state.out1 = next;
      }
    };

    for (let i = 0; i < pattern.length; i++) {
      const ch = pattern[i];
      const quant = pattern[i + 1];

      let frag: Frag;
      if (ch === ".") {
        const s = this.newState({ type: "any" });
        frag = { start: s, outs: [s << 1] };
      } else {
        const s = this.newState({ type: "literal", ch });
        frag = { start: s, outs: [s << 1] };
      }

      if (quant === "*" || quant === "+" || quant === "?") {
        i++;
        const split = this.newState({ type: "split" });
        if (quant === "*") {
          patch(frag.outs, split);
          this.states[split].out1 = frag.start;
          frag = { start: split, outs: [split << 1 | 1] };
        } else if (quant === "+") {
          patch(frag.outs, split);
          this.states[split].out1 = frag.start;
          frag = { start: frag.start, outs: [split << 1 | 1] };
        } else { // ?
          this.states[split].out1 = frag.start;
          frag = { start: split, outs: [...frag.outs, split << 1 | 1] };
        }
      }

      if (stack.length > 0) {
        const prev = stack.pop()!;
        patch(prev.outs, frag.start);
        stack.push({ start: prev.start, outs: frag.outs });
      } else {
        stack.push(frag);
      }
    }

    const matchState = this.newState({ type: "match" });
    this.matchId = matchState;

    if (stack.length > 0) {
      patch(stack[0].outs, matchState);
      return stack[0].start;
    }
    return matchState;
  }

  private addState(states: Set<number>, id: number) {
    if (id === undefined || id === null || states.has(id)) return;
    const s = this.states[id];
    if (!s) return;
    if (s.type === "split") {
      this.addState(states, s.out1!);
      this.addState(states, s.out2!);
    } else {
      states.add(id);
    }
  }

  match(input: string): boolean {
    let current = new Set<number>();
    this.addState(current, this.startId);

    for (const ch of input) {
      const next = new Set<number>();
      for (const id of current) {
        const s = this.states[id];
        if (!s) continue;
        const matches = s.type === "any" || (s.type === "literal" && s.ch === ch);
        if (matches && s.out1 !== undefined) {
          this.addState(next, s.out1);
        }
      }
      current = next;
    }

    return current.has(this.matchId);
  }
}
