/**
 * Beam Search: heuristic-guided search that keeps only the top-k candidates
 * at each step. Trades completeness for memory efficiency.
 */

export interface BeamSearchOptions {
  beamWidth?: number;
  maxSteps?: number;
}

interface Candidate<S> {
  state: S;
  path: S[];
}

export function beamSearch<S>(
  start: S,
  isGoal: (s: S) => boolean,
  heuristic: (s: S) => number,
  neighbors: (s: S) => S[],
  options: BeamSearchOptions = {},
  stateKey: (s: S) => string = (s) => String(s)
): S[] | null {
  const { beamWidth = 10, maxSteps = 10_000 } = options;

  if (isGoal(start)) return [start];

  let beam: Candidate<S>[] = [{ state: start, path: [start] }];
  const visited = new Set<string>([stateKey(start)]);

  for (let step = 0; step < maxSteps && beam.length > 0; step++) {
    const nextCandidates: Candidate<S>[] = [];

    for (const { state, path } of beam) {
      for (const next of neighbors(state)) {
        const k = stateKey(next);
        if (visited.has(k)) continue;
        visited.add(k);
        const newPath = [...path, next];
        if (isGoal(next)) return newPath;
        nextCandidates.push({ state: next, path: newPath });
      }
    }

    if (nextCandidates.length === 0) return null;

    // Keep top-k by heuristic (ascending = closest to goal first)
    nextCandidates.sort((a, b) => heuristic(a.state) - heuristic(b.state));
    beam = nextCandidates.slice(0, beamWidth);
  }

  return null;
}
