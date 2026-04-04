interface ACNode {
  children: Map<string, number>;
  fail: number;
  output: string[];
}

interface Match {
  pattern: string;
  end: number;
  start: number;
}

export class AhoCorasickOnline {
  private nodes: ACNode[];
  private built = false;

  constructor() {
    this.nodes = [{ children: new Map(), fail: 0, output: [] }];
  }

  addPattern(pattern: string): void {
    let cur = 0;
    for (const c of pattern) {
      if (!this.nodes[cur].children.has(c)) {
        this.nodes[cur].children.set(c, this.nodes.length);
        this.nodes.push({ children: new Map(), fail: 0, output: [] });
      }
      cur = this.nodes[cur].children.get(c)!;
    }
    this.nodes[cur].output.push(pattern);
  }

  build(): void {
    const queue: number[] = [];
    for (const [, child] of this.nodes[0].children) {
      this.nodes[child].fail = 0;
      queue.push(child);
    }
    let head = 0;
    while (head < queue.length) {
      const u = queue[head++];
      for (const [c, v] of this.nodes[u].children) {
        let f = this.nodes[u].fail;
        while (f !== 0 && !this.nodes[f].children.has(c)) {
          f = this.nodes[f].fail;
        }
        const fail = this.nodes[f].children.get(c);
        this.nodes[v].fail = (fail !== undefined && fail !== v) ? fail : 0;
        this.nodes[v].output = [...this.nodes[v].output, ...this.nodes[this.nodes[v].fail].output];
        queue.push(v);
      }
    }
    this.built = true;
  }

  search(text: string): Match[] {
    if (!this.built) this.build();
    const matches: Match[] = [];
    let cur = 0;
    for (let i = 0; i < text.length; i++) {
      const c = text[i];
      while (cur !== 0 && !this.nodes[cur].children.has(c)) {
        cur = this.nodes[cur].fail;
      }
      const next = this.nodes[cur].children.get(c);
      cur = next !== undefined ? next : 0;
      for (const pattern of this.nodes[cur].output) {
        matches.push({ pattern, end: i + 1, start: i + 1 - pattern.length });
      }
    }
    return matches;
  }
}
