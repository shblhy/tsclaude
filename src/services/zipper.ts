/**
 * List Zipper: a functional data structure for navigating and editing
 * a list with a focused element. O(1) move, replace, insert, delete at focus.
 */
export interface ListZipper<A> {
  left: A[];   // elements to the left, reversed (head = closest to focus)
  focused: A;
  right: A[];  // elements to the right
}

export function fromList<A>(xs: A[]): ListZipper<A> | null {
  if (xs.length === 0) return null;
  return { left: [], focused: xs[0], right: xs.slice(1) };
}

export function toList<A>(z: ListZipper<A>): A[] {
  return [...z.left.slice().reverse(), z.focused, ...z.right];
}

export function focus<A>(z: ListZipper<A>): A {
  return z.focused;
}

export function goLeft<A>(z: ListZipper<A>): ListZipper<A> | null {
  if (z.left.length === 0) return null;
  const [newFocus, ...rest] = z.left;
  return { left: rest, focused: newFocus, right: [z.focused, ...z.right] };
}

export function goRight<A>(z: ListZipper<A>): ListZipper<A> | null {
  if (z.right.length === 0) return null;
  const [newFocus, ...rest] = z.right;
  return { left: [z.focused, ...z.left], focused: newFocus, right: rest };
}

export function goLeftmost<A>(z: ListZipper<A>): ListZipper<A> {
  let cur = z;
  while (cur.left.length > 0) {
    cur = goLeft(cur)!;
  }
  return cur;
}

export function goRightmost<A>(z: ListZipper<A>): ListZipper<A> {
  let cur = z;
  while (cur.right.length > 0) {
    cur = goRight(cur)!;
  }
  return cur;
}

export function replace<A>(z: ListZipper<A>, a: A): ListZipper<A> {
  return { ...z, focused: a };
}

/** Insert after focus; focus moves to new element */
export function insert<A>(z: ListZipper<A>, a: A): ListZipper<A> {
  return { left: [z.focused, ...z.left], focused: a, right: z.right };
}

/** Delete focused element; focus moves right if possible, else left */
export function delete_<A>(z: ListZipper<A>): ListZipper<A> | null {
  if (z.right.length > 0) {
    const [newFocus, ...rest] = z.right;
    return { left: z.left, focused: newFocus, right: rest };
  }
  if (z.left.length > 0) {
    const [newFocus, ...rest] = z.left;
    return { left: rest, focused: newFocus, right: [] };
  }
  return null;
}
