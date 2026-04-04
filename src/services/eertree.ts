// Eertree (Palindromic Tree / EERTREE)
// Implicit suffix tree for palindromes.
// Supports online construction in O(n) time.
// Stores all distinct palindromic substrings.

export interface EertreeNode {
  len: number;              // length of palindrome (-1 for root1, 0 for root2)
  suffLink: number;         // suffix link to longest proper palindromic suffix
  edges: Map<string, number>; // transitions
}

export interface Eertree {
  nodes: EertreeNode[];
  last: number; // last node index
  s: string;    // processed string
}

function newNode(len: number, suffLink: number): EertreeNode {
  return { len, suffLink, edges: new Map() };
}

export function buildEertree(s: string): Eertree {
  // Node 0: imaginary root with length -1 (root1)
  // Node 1: empty palindrome with length 0 (root2)
  const nodes: EertreeNode[] = [
    newNode(-1, 0), // node 0: length -1
    newNode(0, 0),  // node 1: length 0
  ];
  let last = 1;
  const str = "#" + s; // 1-indexed

  for (let i = 1; i < str.length; i++) {
    const c = str[i];
    // Find longest palindromic suffix of str[1..i] that can be extended
    let cur = last;
    while (true) {
      const j = i - nodes[cur].len - 1;
      if (j >= 1 && str[j] === c) break;
      cur = nodes[cur].suffLink;
    }
    if (nodes[cur].edges.has(c)) {
      last = nodes[cur].edges.get(c)!;
      continue;
    }
    // Create new node
    const newLen = nodes[cur].len + 2;
    const newIdx = nodes.length;
    // Find suffix link for new node
    let tmp = nodes[cur].suffLink;
    if (newLen === 1) {
      tmp = 1; // single character palindrome, suffix link is empty palindrome
    } else {
      while (true) {
        const j = i - nodes[tmp].len - 1;
        if (j >= 1 && str[j] === c) break;
        tmp = nodes[tmp].suffLink;
      }
      tmp = nodes[tmp].edges.get(c) ?? 1;
    }
    nodes.push(newNode(newLen, tmp));
    nodes[cur].edges.set(c, newIdx);
    last = newIdx;
  }

  return { nodes, last, s };
}

/** Count distinct palindromic substrings (excluding the two root nodes) */
export function countPalindromes(tree: Eertree): number {
  // nodes[0] and nodes[1] are roots, real palindromes start from index 2
  return tree.nodes.length - 2;
}

/** Returns the length of the longest palindromic substring */
export function longestPalindrome(s: string): number {
  if (s.length === 0) return 0;
  const tree = buildEertree(s);
  let maxLen = 1;
  for (let i = 2; i < tree.nodes.length; i++) {
    if (tree.nodes[i].len > maxLen) maxLen = tree.nodes[i].len;
  }
  return maxLen;
}
