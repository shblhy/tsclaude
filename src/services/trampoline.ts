/**
 * Trampoline: eliminates stack overflows from deeply recursive functions
 * by converting them into iterative loops.
 * A Trampoline<A> is either Done (has a result) or Bounce (thunk to continue).
 */
export type Trampoline<A> =
  | { tag: "Done"; value: A }
  | { tag: "Bounce"; thunk: () => Trampoline<A> };

export function Done<A>(value: A): Trampoline<A> {
  return { tag: "Done", value };
}

export function Bounce<A>(thunk: () => Trampoline<A>): Trampoline<A> {
  return { tag: "Bounce", thunk };
}

/** Run a trampoline iteratively until Done */
export function run<A>(t: Trampoline<A>): A {
  let current = t;
  while (current.tag === "Bounce") {
    current = current.thunk();
  }
  return current.value;
}

/** Factorial using trampoline (BigInt for large n) */
export function trampolineFact(n: number): bigint {
  function go(n: bigint, acc: bigint): Trampoline<bigint> {
    if (n <= 0n) return Done(acc);
    return Bounce(() => go(n - 1n, acc * n));
  }
  return run(go(BigInt(n), 1n));
}

/** Fibonacci using trampoline (iterative-style via acc) */
export function trampolineFib(n: number): number {
  function go(n: number, a: number, b: number): Trampoline<number> {
    if (n === 0) return Done(a);
    return Bounce(() => go(n - 1, b, a + b));
  }
  return run(go(n, 0, 1));
}

/** Mutual recursion: isEven/isOdd via trampoline */
export function trampolineEvenOdd(n: number): boolean {
  function isEven(n: number): Trampoline<boolean> {
    if (n === 0) return Done(true);
    return Bounce(() => isOdd(n - 1));
  }
  function isOdd(n: number): Trampoline<boolean> {
    if (n === 0) return Done(false);
    return Bounce(() => isEven(n - 1));
  }
  return run(isEven(n));
}
