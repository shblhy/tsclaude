interface TrieNode {
  children: Map<string, { edge: string; node: TrieNode }>;
  isEnd: boolean;
}

function newNode(): TrieNode {
  return { children: new Map(), isEnd: false };
}

export class CompactTrie {
  private root: TrieNode;

  constructor() {
    this.root = newNode();
  }

  insert(word: string): void {
    let node = this.root;
    let i = 0;
    
    while (i < word.length) {
      const c = word[i];
      const entry = node.children.get(c);
      
      if (!entry) {
        const newN = newNode();
        newN.isEnd = true;
        node.children.set(c, { edge: word.slice(i), node: newN });
        return;
      }
      
      const { edge, node: next } = entry;
      let j = 0;
      while (j < edge.length && i < word.length && edge[j] === word[i]) {
        j++;
        i++;
      }
      
      if (j === edge.length) {
        // Full edge matched
        node = next;
      } else {
        // Split edge
        const splitNode = newNode();
        splitNode.children.set(edge[j], { edge: edge.slice(j), node: next });
        node.children.set(c, { edge: edge.slice(0, j), node: splitNode });
        
        if (i < word.length) {
          const leafNode = newNode();
          leafNode.isEnd = true;
          splitNode.children.set(word[i], { edge: word.slice(i), node: leafNode });
        } else {
          splitNode.isEnd = true;
        }
        return;
      }
    }
    node.isEnd = true;
  }

  search(word: string): boolean {
    let node = this.root;
    let i = 0;
    
    while (i < word.length) {
      const c = word[i];
      const entry = node.children.get(c);
      if (!entry) return false;
      
      const { edge, node: next } = entry;
      if (!word.startsWith(edge, i)) {
        // Check if edge starts with word[i:]
        const remaining = word.slice(i);
        if (!edge.startsWith(remaining)) return false;
        // word ends in the middle of edge
        return false; // not a complete word
      }
      i += edge.length;
      node = next;
    }
    return node.isEnd;
  }

  startsWith(prefix: string): string[] {
    let node = this.root;
    let i = 0;
    let accumulated = '';
    
    while (i < prefix.length) {
      const c = prefix[i];
      const entry = node.children.get(c);
      if (!entry) return [];
      
      const { edge, node: next } = entry;
      const remaining = prefix.slice(i);
      
      if (edge.startsWith(remaining)) {
        // prefix ends in the middle of this edge
        accumulated += edge;
        // collect all words from this node
        return this.collectWords(next, prefix.slice(0, i) + edge);
      }
      
      if (!remaining.startsWith(edge)) return [];
      
      accumulated += edge;
      i += edge.length;
      node = next;
    }
    
    return this.collectWords(node, accumulated);
  }

  private collectWords(node: TrieNode, prefix: string): string[] {
    const result: string[] = [];
    if (node.isEnd) result.push(prefix);
    for (const [, { edge, node: child }] of node.children) {
      result.push(...this.collectWords(child, prefix + edge));
    }
    return result;
  }

  delete(word: string): boolean {
    // Simple: mark as not end, ignore cleanup
    let node = this.root;
    let i = 0;
    
    while (i < word.length) {
      const c = word[i];
      const entry = node.children.get(c);
      if (!entry) return false;
      const { edge, node: next } = entry;
      if (!word.startsWith(edge, i)) return false;
      i += edge.length;
      node = next;
    }
    
    if (node.isEnd) { node.isEnd = false; return true; }
    return false;
  }
}
