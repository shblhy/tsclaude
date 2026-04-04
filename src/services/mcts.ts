/**
 * Monte Carlo Tree Search (MCTS) with UCB1 selection.
 */

interface MCTSOptions<S> {
  isTerminal: (s: S) => boolean;
  getChildren: (s: S) => S[];
  simulate: (s: S) => number; // returns 0..1 reward
  iterations?: number;
  explorationC?: number;
}

interface MCTSNode<S> {
  state: S;
  visits: number;
  wins: number;
  children: MCTSNode<S>[];
  parent: MCTSNode<S> | null;
  untriedActions: S[];
}

export class MCTS<S> {
  private opts: Required<MCTSOptions<S>>;

  constructor(opts: MCTSOptions<S>) {
    this.opts = { iterations: 1000, explorationC: Math.SQRT2, ...opts };
  }

  search(root: S): S | null {
    const { isTerminal, getChildren } = this.opts;
    if (isTerminal(root)) return null;
    const rootNode = this.makeNode(root, null);
    for (let i = 0; i < this.opts.iterations; i++) {
      const node = this.select(rootNode);
      const expanded = this.expand(node);
      const reward = this.rollout(expanded.state);
      this.backpropagate(expanded, reward);
    }
    // Pick child with most visits
    let best: MCTSNode<S> | null = null;
    for (const child of rootNode.children) {
      if (!best || child.visits > best.visits) best = child;
    }
    return best ? best.state : getChildren(root)[0];
  }

  private makeNode(state: S, parent: MCTSNode<S> | null): MCTSNode<S> {
    return {
      state,
      visits: 0,
      wins: 0,
      children: [],
      parent,
      untriedActions: this.opts.getChildren(state),
    };
  }

  private ucb1(node: MCTSNode<S>, parentVisits: number): number {
    if (node.visits === 0) return Infinity;
    return (
      node.wins / node.visits +
      this.opts.explorationC * Math.sqrt(Math.log(parentVisits) / node.visits)
    );
  }

  private select(node: MCTSNode<S>): MCTSNode<S> {
    while (!this.opts.isTerminal(node.state) && node.untriedActions.length === 0) {
      let best: MCTSNode<S> | null = null;
      let bestScore = -Infinity;
      for (const child of node.children) {
        const score = this.ucb1(child, node.visits);
        if (score > bestScore) { bestScore = score; best = child; }
      }
      if (!best) break;
      node = best;
    }
    return node;
  }

  private expand(node: MCTSNode<S>): MCTSNode<S> {
    if (node.untriedActions.length === 0) return node;
    const idx = Math.floor(Math.random() * node.untriedActions.length);
    const [action] = node.untriedActions.splice(idx, 1);
    const child = this.makeNode(action, node);
    node.children.push(child);
    return child;
  }

  private rollout(state: S): number {
    return this.opts.simulate(state);
  }

  private backpropagate(node: MCTSNode<S>, reward: number): void {
    let cur: MCTSNode<S> | null = node;
    while (cur) {
      cur.visits++;
      cur.wins += reward;
      cur = cur.parent;
    }
  }
}
