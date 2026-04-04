interface SAMState {
  len: number;
  link: number;
  next: Map<string, number>;
}

export class SuffixAutomaton {
  private states: SAMState[];
  private last: number;

  constructor() {
    this.states = [{ len: 0, link: -1, next: new Map() }];
    this.last = 0;
  }

  extend(c: string): void {
    const cur = this.states.length;
    this.states.push({ len: this.states[this.last].len + 1, link: -1, next: new Map() });
    let p = this.last;
    
    while (p !== -1 && !this.states[p].next.has(c)) {
      this.states[p].next.set(c, cur);
      p = this.states[p].link;
    }

    if (p === -1) {
      this.states[cur].link = 0;
    } else {
      const q = this.states[p].next.get(c)!;
      if (this.states[p].len + 1 === this.states[q].len) {
        this.states[cur].link = q;
      } else {
        const clone = this.states.length;
        this.states.push({
          len: this.states[p].len + 1,
          link: this.states[q].link,
          next: new Map(this.states[q].next)
        });
        while (p !== -1 && this.states[p].next.get(c) === q) {
          this.states[p].next.set(c, clone);
          p = this.states[p].link;
        }
        this.states[q].link = clone;
        this.states[cur].link = clone;
      }
    }
    this.last = cur;
  }

  countDistinctSubstrings(): number {
    let count = 0;
    for (let i = 1; i < this.states.length; i++) {
      const link = this.states[i].link;
      count += this.states[i].len - this.states[link].len;
    }
    return count;
  }

  contains(s: string): boolean {
    let cur = 0;
    for (const c of s) {
      const next = this.states[cur].next.get(c);
      if (next === undefined) return false;
      cur = next;
    }
    return true;
  }
}
