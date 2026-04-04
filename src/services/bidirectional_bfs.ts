/**
 * Bidirectional BFS: simultaneous BFS from start and goal,
 * meeting in the middle for O(b^(d/2)) time vs O(b^d) for standard BFS.
 */

export function bidirectionalBFS<N>(
  start: N,
  goal: N,
  neighbors: (n: N) => N[],
  key: (n: N) => string = (n) => String(n)
): N[] | null {
  const ks = key(start);
  const kg = key(goal);
  if (ks === kg) return [start];

  // Forward and backward frontiers
  const fParent = new Map<string, string | null>([[ks, null]]);
  const bParent = new Map<string, string | null>([[kg, null]]);
  const fNodes = new Map<string, N>([[ks, start]]);
  const bNodes = new Map<string, N>([[kg, goal]]);
  let fFrontier: N[] = [start];
  let bFrontier: N[] = [goal];

  while (fFrontier.length > 0 || bFrontier.length > 0) {
    // Expand smaller frontier
    if (fFrontier.length > 0) {
      const next: N[] = [];
      for (const node of fFrontier) {
        for (const nb of neighbors(node)) {
          const k = key(nb);
          if (!fParent.has(k)) {
            fParent.set(k, key(node));
            fNodes.set(k, nb);
            next.push(nb);
            if (bParent.has(k)) {
              return buildPath(k, fParent, fNodes, bParent, bNodes);
            }
          }
        }
      }
      fFrontier = next;
    }

    if (bFrontier.length > 0) {
      const next: N[] = [];
      for (const node of bFrontier) {
        for (const nb of neighbors(node)) {
          const k = key(nb);
          if (!bParent.has(k)) {
            bParent.set(k, key(node));
            bNodes.set(k, nb);
            next.push(nb);
            if (fParent.has(k)) {
              return buildPath(k, fParent, fNodes, bParent, bNodes);
            }
          }
        }
      }
      bFrontier = next;
    }
  }
  return null;
}

function buildPath<N>(
  meetKey: string,
  fParent: Map<string, string | null>,
  fNodes: Map<string, N>,
  bParent: Map<string, string | null>,
  bNodes: Map<string, N>
): N[] {
  // Forward half: start -> meet
  const forward: N[] = [];
  let cur: string | null = meetKey;
  while (cur !== null) {
    forward.unshift(fNodes.get(cur)!);
    cur = fParent.get(cur) ?? null;
  }
  // Backward half: meet -> goal (skip meet node itself)
  cur = bParent.get(meetKey) ?? null;
  while (cur !== null) {
    forward.push(bNodes.get(cur)!);
    cur = bParent.get(cur) ?? null;
  }
  return forward;
}
