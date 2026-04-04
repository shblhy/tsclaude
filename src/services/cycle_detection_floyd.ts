interface CycleResult {
  hasCycle: boolean;
  cycleStart?: number;
  cycleLength?: number;
}

export function floydCycleDetection(
  start: number,
  next: (x: number) => number,
  isEnd: (x: number) => boolean = () => false,
  maxSteps = 10000
): CycleResult {
  let slow = start;
  let fast = start;
  let steps = 0;

  // Phase 1: detect cycle
  while (steps < maxSteps) {
    slow = next(slow);
    const f1 = next(fast);
    if (isEnd(f1)) return { hasCycle: false };
    fast = next(f1);
    if (isEnd(fast)) return { hasCycle: false };
    steps++;
    if (slow === fast) break;
  }

  if (slow !== fast) return { hasCycle: false };

  // Phase 2: find cycle start
  let start1 = start;
  let start2 = slow;
  while (start1 !== start2) {
    start1 = next(start1);
    start2 = next(start2);
  }
  const cycleStart = start1;

  // Phase 3: find cycle length
  let length = 1;
  let cur = next(cycleStart);
  while (cur !== cycleStart) {
    cur = next(cur);
    length++;
  }

  return { hasCycle: true, cycleStart, cycleLength: length };
}
