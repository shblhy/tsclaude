/**
 * Boggle Solver - finds all dictionary words in a Boggle board using Trie + DFS.
 * Adjacent cells are 8-directional; each cell may only be used once per word.
 */

class TrieNode {
  children: Map<string, TrieNode> = new Map();
  word: string | null = null;
}

export class BoggleSolver {
  private root: TrieNode;
  private rows: number;
  private cols: number;
  private board: string[][];

  constructor(board: string[][], dictionary: string[]) {
    this.board = board;
    this.rows = board.length;
    this.cols = board[0].length;
    this.root = this.buildTrie(dictionary);
  }

  private buildTrie(words: string[]): TrieNode {
    const root = new TrieNode();
    for (const word of words) {
      let node = root;
      for (const ch of word.toUpperCase()) {
        if (!node.children.has(ch)) node.children.set(ch, new TrieNode());
        node = node.children.get(ch)!;
      }
      node.word = word.toUpperCase();
    }
    return root;
  }

  findWords(): string[] {
    const results = new Set<string>();
    const visited = Array.from({ length: this.rows }, () => new Array(this.cols).fill(false));

    const dfs = (r: number, c: number, node: TrieNode) => {
      if (r < 0 || r >= this.rows || c < 0 || c >= this.cols) return;
      if (visited[r][c]) return;
      const ch = this.board[r][c].toUpperCase();
      const next = node.children.get(ch);
      if (!next) return;

      visited[r][c] = true;
      if (next.word) results.add(next.word);

      for (let dr = -1; dr <= 1; dr++) {
        for (let dc = -1; dc <= 1; dc++) {
          if (dr === 0 && dc === 0) continue;
          dfs(r + dr, c + dc, next);
        }
      }
      visited[r][c] = false;
    };

    for (let r = 0; r < this.rows; r++) {
      for (let c = 0; c < this.cols; c++) {
        dfs(r, c, this.root);
      }
    }

    return Array.from(results);
  }
}
