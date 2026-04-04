/**
 * Polyphase Merge Sort - an external sorting algorithm optimized for
 * tape-based (sequential access) storage. Uses Fibonacci-distributed
 * runs across k tapes instead of 2k tapes like standard merge sort.
 * This in-memory simulation demonstrates the algorithm's run distribution.
 *
 * Distribution follows the Fibonacci sequence to minimize passes.
 * Uses 3 "tapes" (arrays) internally.
 */

/** Merge two sorted arrays into one. */
function mergeSorted(a: number[], b: number[]): number[] {
  const result: number[] = [];
  let i = 0;
  let j = 0;
  while (i < a.length && j < b.length) {
    if (a[i] <= b[j]) result.push(a[i++]);
    else result.push(b[j++]);
  }
  while (i < a.length) result.push(a[i++]);
  while (j < b.length) result.push(b[j++]);
  return result;
}

/** Split array into initial sorted runs using natural run detection. */
function naturalRuns(arr: number[]): number[][] {
  if (arr.length === 0) return [];
  const runs: number[][] = [];
  let i = 0;
  while (i < arr.length) {
    const run: number[] = [arr[i]];
    i++;
    while (i < arr.length && arr[i] >= arr[i - 1]) {
      run.push(arr[i]);
      i++;
    }
    runs.push(run);
  }
  return runs;
}

/**
 * Distribute runs across tapes following Fibonacci distribution.
 * For 3-tape polyphase sort, fibonacci distribution: [f(n), f(n-1), 0]
 */
function fibDistribute(runs: number[][]): [number[][], number[][]] {
  const tape1: number[][] = [];
  const tape2: number[][] = [];
  // Fibonacci distribution: alternating with fib weights
  let fib = [1, 1];
  let level = 1;
  let placed = 0;
  let onTape1 = true;

  for (const run of runs) {
    if (onTape1) {
      tape1.push(run);
    } else {
      tape2.push(run);
    }
    placed++;
    // Switch tape based on fibonacci sequence
    if (placed >= fib[level]) {
      if (!onTape1) {
        level++;
        fib.push(fib[fib.length - 1] + fib[fib.length - 2]);
      }
      onTape1 = !onTape1;
      placed = 0;
    }
  }
  return [tape1, tape2];
}

/**
 * Polyphase Merge Sort using 3 virtual tapes.
 * Distributes initial runs across two input tapes following Fibonacci counts,
 * then merges pairs into a third tape, rotating roles until sorted.
 */
export function polyphaseMergeSort(arr: number[]): number[] {
  if (arr.length <= 1) return [...arr];

  // Generate initial sorted runs
  let runs = naturalRuns([...arr]);

  // Polyphase merge: use 3 tapes
  // Keep merging until only one run remains
  while (runs.length > 1) {
    const [tape1, tape2] = fibDistribute(runs);
    const output: number[][] = [];

    const minLen = Math.min(tape1.length, tape2.length);
    for (let i = 0; i < minLen; i++) {
      output.push(mergeSorted(tape1[i], tape2[i]));
    }
    // Append remaining runs from longer tape
    const longer = tape1.length > tape2.length ? tape1 : tape2;
    for (let i = minLen; i < longer.length; i++) {
      output.push(longer[i]);
    }

    runs = output;
  }

  return runs[0];
}
