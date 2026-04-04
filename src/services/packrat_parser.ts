/**
 * Packrat Parser - memoized recursive descent for PEG grammars
 * O(n) parsing time through memoization of intermediate results
 */

export type PegRule =
  | { type: "literal"; value: string }
  | { type: "seq"; rules: string[] }
  | { type: "choice"; rules: string[] }
  | { type: "star"; rule: string }
  | { type: "plus"; rule: string }
  | { type: "optional"; rule: string };

export type PackratGrammar = Record<string, PegRule>;

export interface ParseResult {
  success: boolean;
  value?: string;
  pos?: number; // end position if success
}

export interface PackratParser {
  parse(input: string): ParseResult;
}

type MemoKey = `${string}@${number}`;

/**
 * Build a packrat parser from a PEG grammar
 * The grammar must have a "start" rule
 */
export function buildPackratParser(grammar: PackratGrammar): PackratParser {
  return {
    parse(input: string): ParseResult {
      const memo = new Map<MemoKey, ParseResult & { pos: number }>();

      function apply(ruleName: string, pos: number): ParseResult & { pos: number } {
        const key: MemoKey = `${ruleName}@${pos}`;
        if (memo.has(key)) return memo.get(key)!;

        const rule = grammar[ruleName];
        if (!rule) return { success: false, pos };

        let result: ParseResult & { pos: number };

        if (rule.type === "literal") {
          const end = pos + rule.value.length;
          if (input.slice(pos, end) === rule.value) {
            result = { success: true, value: rule.value, pos: end };
          } else {
            result = { success: false, pos };
          }
        } else if (rule.type === "seq") {
          let cur = pos;
          let combined = "";
          let ok = true;
          for (const r of rule.rules) {
            const sub = apply(r, cur);
            if (!sub.success) { ok = false; break; }
            combined += sub.value ?? "";
            cur = sub.pos;
          }
          result = ok ? { success: true, value: combined, pos: cur } : { success: false, pos };
        } else if (rule.type === "choice") {
          result = { success: false, pos };
          for (const r of rule.rules) {
            const sub = apply(r, pos);
            if (sub.success) { result = sub; break; }
          }
        } else if (rule.type === "star") {
          let cur = pos;
          let combined = "";
          while (true) {
            const sub = apply(rule.rule, cur);
            if (!sub.success) break;
            combined += sub.value ?? "";
            cur = sub.pos;
          }
          result = { success: true, value: combined, pos: cur };
        } else if (rule.type === "plus") {
          const first = apply(rule.rule, pos);
          if (!first.success) { result = { success: false, pos }; }
          else {
            let cur = first.pos;
            let combined = first.value ?? "";
            while (true) {
              const sub = apply(rule.rule, cur);
              if (!sub.success) break;
              combined += sub.value ?? "";
              cur = sub.pos;
            }
            result = { success: true, value: combined, pos: cur };
          }
        } else { // optional
          const sub = apply((rule as { type: "optional"; rule: string }).rule, pos);
          result = sub.success ? sub : { success: true, value: "", pos };
        }

        memo.set(key, result);
        return result;
      }

      const r = apply("start", 0);
      if (r.success && r.pos === input.length) return { success: true, value: r.value };
      if (r.success) return { success: false }; // didn't consume all input
      return { success: false };
    }
  };
}
