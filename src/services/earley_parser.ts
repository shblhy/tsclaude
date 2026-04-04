/**
 * EarleyParser - Earley 解析算法
 *
 * 通用上下文无关文法解析器：
 * - 支持任意 CFG 包括歧义文法
 * - 时间复杂度 O(n^3)，对无歧义文法 O(n^2)
 */

export interface Production {
  lhs: string;
  rhs: string[];
}

interface EarleyItem {
  rule: Production;
  dot: number;   // position in rhs
  origin: number; // chart set index where item started
}

function itemKey(item: EarleyItem): string {
  return `${item.rule.lhs}->${item.rule.rhs.join(",")}.${item.dot}@${item.origin}`;
}

export class EarleyParser {
  private readonly grammar: Production[];
  private readonly start: string;

  constructor(grammar: Production[], start: string) {
    this.grammar = grammar;
    this.start = start;
  }

  recognizes(tokens: string[]): boolean {
    const n = tokens.length;
    const chart: EarleyItem[][] = Array.from({ length: n + 1 }, () => []);
    const seen: Set<string>[] = Array.from({ length: n + 1 }, () => new Set());

    const add = (k: number, item: EarleyItem) => {
      const key = itemKey(item);
      if (!seen[k].has(key)) {
        seen[k].add(key);
        chart[k].push(item);
      }
    };

    // Initialize with start rules
    for (const rule of this.grammar) {
      if (rule.lhs === this.start) {
        add(0, { rule, dot: 0, origin: 0 });
      }
    }

    for (let k = 0; k <= n; k++) {
      for (let i = 0; i < chart[k].length; i++) {
        const item = chart[k][i];
        if (item.dot < item.rule.rhs.length) {
          const next = item.rule.rhs[item.dot];
          // Predictor: next is non-terminal
          const isNonTerminal = this.grammar.some(r => r.lhs === next);
          if (isNonTerminal) {
            for (const rule of this.grammar) {
              if (rule.lhs === next) {
                add(k, { rule, dot: 0, origin: k });
              }
            }
          }
          // Scanner: next is terminal
          if (k < n && tokens[k] === next) {
            add(k + 1, { rule: item.rule, dot: item.dot + 1, origin: item.origin });
          }
        } else {
          // Completer
          for (const prev of chart[item.origin]) {
            if (prev.dot < prev.rule.rhs.length && prev.rule.rhs[prev.dot] === item.rule.lhs) {
              add(k, { rule: prev.rule, dot: prev.dot + 1, origin: prev.origin });
            }
          }
        }
      }
    }

    return chart[n].some(item =>
      item.rule.lhs === this.start &&
      item.dot === item.rule.rhs.length &&
      item.origin === 0
    );
  }
}
