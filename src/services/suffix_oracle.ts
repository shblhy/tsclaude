// Factor Oracle / Suffix Oracle: O(n) construction, recognizes all substrings of a string
interface OState {
  next: Map<string, number>;
  supply: number; // supply function (failure link)
}

export class SuffixOracle {
  private states: OState[] = [];
  private last: number = 0;

  constructor(s: string) {
    // initial state
    this.states.push({ next: new Map(), supply: -1 });
    this.last = 0;
    for (const c of s) {
      this.addChar(c);
    }
  }

  private addChar(c: string): void {
    const newState = this.states.length;
    this.states.push({ next: new Map(), supply: 0 });
    let cur = this.last;
    while (cur !== -1 && !this.states[cur].next.has(c)) {
      this.states[cur].next.set(c, newState);
      cur = this.states[cur].supply;
    }
    if (cur === -1) {
      this.states[newState].supply = 0;
    } else {
      this.states[newState].supply = this.states[cur].next.get(c)!;
    }
    this.last = newState;
  }

  accept(s: string): boolean {
    if (s.length === 0) return false;
    let cur = 0;
    for (const c of s) {
      const next = this.states[cur].next.get(c);
      if (next === undefined) return false;
      cur = next;
    }
    return true;
  }

  size(): number {
    return this.states.length;
  }
}
