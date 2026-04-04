/**
 * Persistent Trie - immutable trie with path-copying versioning.
 * Each insert creates a new version while sharing unchanged nodes.
 * Space: O(m * alphabet) per version where m = word length.
 */

interface PTNode {
  children: Array<number>; // indices into node pool, -1 = null
  isEnd: boolean;
  wordCount: number; // subtree word count
}

const ALPHA = 26;

export class PersistentTrie {
  private nodes: PTNode[] = [];
  private roots: number[] = []; // version -> root node index

  constructor() {
    // Create initial empty root (version 0)
    this.nodes.push(this.newNode());
    this.roots.push(0);
  }

  private newNode(): PTNode {
    return {
      children: new Array(ALPHA).fill(-1),
      isEnd: false,
      wordCount: 0,
    };
  }

  private copyNode(idx: number): number {
    const src = this.nodes[idx];
    this.nodes.push({
      children: [...src.children],
      isEnd: src.isEnd,
      wordCount: src.wordCount,
    });
    return this.nodes.length - 1;
  }

  private charIndex(c: string): number {
    return c.charCodeAt(0) - 97; // 'a' = 0
  }

  /**
   * Insert a word into version `version` and return new version id.
   */
  insert(version: number, word: string): number {
    const newRoot = this.insertHelper(this.roots[version], word, 0);
    this.roots.push(newRoot);
    return this.roots.length - 1;
  }

  private insertHelper(nodeIdx: number, word: string, depth: number): number {
    const newIdx = this.copyNode(nodeIdx);
    const node = this.nodes[newIdx];
    if (depth === word.length) {
      if (!node.isEnd) {
        node.isEnd = true;
        node.wordCount++;
      }
      return newIdx;
    }
    const ci = this.charIndex(word[depth]);
    let childIdx = node.children[ci];
    if (childIdx === -1) {
      // Create new node
      this.nodes.push(this.newNode());
      childIdx = this.nodes.length - 1;
    }
    const newChildIdx = this.insertHelper(childIdx, word, depth + 1);
    node.children[ci] = newChildIdx;
    // Update word count: new minus old
    const oldCount = this.nodes[childIdx]?.wordCount ?? 0;
    const newCount = this.nodes[newChildIdx].wordCount;
    node.wordCount += newCount - oldCount;
    return newIdx;
  }

  /**
   * Search for a word in a given version.
   */
  search(version: number, word: string): boolean {
    let nodeIdx = this.roots[version];
    for (const c of word) {
      const ci = this.charIndex(c);
      if (ci < 0 || ci >= ALPHA) return false;
      const node = this.nodes[nodeIdx];
      if (node.children[ci] === -1) return false;
      nodeIdx = node.children[ci];
    }
    return this.nodes[nodeIdx].isEnd;
  }

  /**
   * Count total words in a version.
   */
  wordCount(version: number): number {
    return this.nodes[this.roots[version]].wordCount;
  }
}
