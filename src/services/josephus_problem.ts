/**
 * Josephus Problem
 *
 * n people stand in a circle; every k-th person is eliminated.
 * Returns the 0-indexed position of the last survivor.
 *
 * Recurrence: J(1,k)=0, J(n,k)=(J(n-1,k)+k) mod n
 */

/** Recursive solution O(n) time O(n) stack */
export function josephusRecursive(n: number, k: number): number {
  if (n === 1) return 0;
  return (josephusRecursive(n - 1, k) + k) % n;
}

/** Iterative solution O(n) time O(1) space */
export function josephusIterative(n: number, k: number): number {
  let pos = 0;
  for (let i = 2; i <= n; i++) {
    pos = (pos + k) % i;
  }
  return pos;
}

/** Returns 1-indexed survivor position */
export function josephusSafe(n: number, k: number): number {
  return josephusIterative(n, k) + 1;
}

/**
 * Returns the full elimination order as 1-indexed positions.
 * josephusPosition(n, k)[n-1] is the survivor.
 */
export function josephusPosition(n: number, k: number): number[] {
  const order: number[] = [];
  const people = Array.from({ length: n }, (_, i) => i + 1);
  let idx = 0;
  while (people.length > 0) {
    idx = (idx + k - 1) % people.length;
    order.push(people[idx]);
    people.splice(idx, 1);
    if (idx === people.length) idx = 0;
  }
  return order;
}
