/**
 * CYK (Cocke-Younger-Kasami) Algorithm
 * O(n^3 * |G|) dynamic programming parser for context-free grammars in CNF
 */

export interface BinaryRule {
  lhs: string;
  rhs1: string;
  rhs2: string;
}

/**
 * Grammar in Chomsky Normal Form (CNF):
 * - Terminal rules: terminal symbol -> list of non-terminals that produce it
 * - Binary rules: A -> B C
 */
export interface CNFGrammar {
  start: string;
  /** Map from terminal symbol to list of non-terminals that produce it */
  terminals: Record<string, string[]>;
  /** Binary production rules */
  binary: BinaryRule[];
}

/**
 * Placeholder for CNF conversion - in practice a full implementation would convert
 * arbitrary CFG to CNF. This is the interface for future use.
 */
export function toCNF(grammar: CNFGrammar): CNFGrammar {
  return grammar; // Already in CNF for our purposes
}

/**
 * CYK membership test: does the grammar derive the given sequence of tokens?
 * @param grammar - grammar in Chomsky Normal Form
 * @param tokens - input token sequence
 * @returns true if the start symbol can derive the input
 */
export function cykParse(grammar: CNFGrammar, tokens: string[]): boolean {
  const n = tokens.length;
  if (n === 0) return false;

  // table[i][j] = set of non-terminals that derive tokens[i..j] (inclusive)
  const table: Set<string>[][] = Array.from({ length: n }, () =>
    Array.from({ length: n }, () => new Set<string>())
  );

  // Fill in length-1 substrings from terminal rules
  for (let i = 0; i < n; i++) {
    const tok = tokens[i];
    const nts = grammar.terminals[tok] ?? [];
    for (const nt of nts) {
      table[i][i].add(nt);
    }
  }

  // Fill in substrings of increasing length
  for (let len = 2; len <= n; len++) {
    for (let i = 0; i <= n - len; i++) {
      const j = i + len - 1;
      for (const rule of grammar.binary) {
        for (let k = i; k < j; k++) {
          if (table[i][k].has(rule.rhs1) && table[k + 1][j].has(rule.rhs2)) {
            table[i][j].add(rule.lhs);
          }
        }
      }
    }
  }

  return table[0][n - 1].has(grammar.start);
}
