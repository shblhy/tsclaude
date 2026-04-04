/**
 * Random Walk Simulation
 * 1D and 2D symmetric random walks on integer lattice.
 * Self-avoiding walk uses backtracking to avoid revisiting positions.
 * Recurrence probability estimation via Monte Carlo simulation.
 */

export function randomWalk1D(steps: number): number[] {
  const path = [0];
  let pos = 0;
  for (let i = 0; i < steps; i++) {
    pos += Math.random() < 0.5 ? 1 : -1;
    path.push(pos);
  }
  return path;
}

export function randomWalk2D(steps: number): [number, number][] {
  const DIRS: [number, number][] = [[1, 0], [-1, 0], [0, 1], [0, -1]];
  const path: [number, number][] = [[0, 0]];
  let [x, y] = [0, 0];
  for (let i = 0; i < steps; i++) {
    const [dx, dy] = DIRS[Math.floor(Math.random() * 4)];
    x += dx;
    y += dy;
    path.push([x, y]);
  }
  return path;
}

export function randomWalkExpectedReturn(
  maxSteps: number,
  trials: number,
): number {
  let returns = 0;
  for (let t = 0; t < trials; t++) {
    let pos = 0;
    for (let i = 0; i < maxSteps; i++) {
      pos += Math.random() < 0.5 ? 1 : -1;
      if (pos === 0) {
        returns++;
        break;
      }
    }
  }
  return returns / trials;
}

export function selfAvoidingWalk(maxSteps: number): [number, number][] {
  const DIRS: [number, number][] = [[1, 0], [-1, 0], [0, 1], [0, -1]];
  const path: [number, number][] = [[0, 0]];
  const visited = new Set<string>(['0,0']);

  function backtrack(x: number, y: number, steps: number): boolean {
    if (steps === 0) return true;
    const shuffled = [...DIRS].sort(() => Math.random() - 0.5);
    for (const [dx, dy] of shuffled) {
      const nx = x + dx;
      const ny = y + dy;
      const key = `${nx},${ny}`;
      if (!visited.has(key)) {
        visited.add(key);
        path.push([nx, ny]);
        if (backtrack(nx, ny, steps - 1)) return true;
        path.pop();
        visited.delete(key);
      }
    }
    return false;
  }

  backtrack(0, 0, maxSteps);
  return path;
}
