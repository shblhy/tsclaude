/**
 * 第1层：基础设施层 - Token Budget 解析
 *
 * 对应 Claude Code 的 tokenBudget.ts
 *
 * 核心职责：
 * - 解析用户输入中的 token 预算表达式
 * - 支持简写（+500k）和详细格式（use 2M tokens）
 * - 定位预算表达式在文本中的位置
 * - 生成预算继续消息
 */

// 简写格式，锚定在开头：+500k, +2M, +1.5b
const SHORTHAND_START_RE = /^\s*\+(\d+(?:\.\d+)?)\s*(k|m|b)\b/i;
// 简写格式，锚定在结尾（前面需要空白）
const SHORTHAND_END_RE = /\s\+(\d+(?:\.\d+)?)\s*(k|m|b)\s*[.!?]?\s*$/i;
// 详细格式：use/spend 500k tokens
const VERBOSE_RE = /\b(?:use|spend)\s+(\d+(?:\.\d+)?)\s*(k|m|b)\s*tokens?\b/i;
const VERBOSE_RE_G = new RegExp(VERBOSE_RE.source, 'gi');

const MULTIPLIERS: Record<string, number> = {
  k: 1_000,
  m: 1_000_000,
  b: 1_000_000_000,
};

function parseBudgetMatch(value: string, suffix: string): number {
  return parseFloat(value) * MULTIPLIERS[suffix.toLowerCase()]!;
}

/**
 * 解析文本中的 token 预算表达式
 * 支持：+500k, +2M, use 500k tokens, spend 2M tokens
 * 返回 token 数量或 null
 */
export function parseTokenBudget(text: string): number | null {
  const startMatch = text.match(SHORTHAND_START_RE);
  if (startMatch) return parseBudgetMatch(startMatch[1]!, startMatch[2]!);
  const endMatch = text.match(SHORTHAND_END_RE);
  if (endMatch) return parseBudgetMatch(endMatch[1]!, endMatch[2]!);
  const verboseMatch = text.match(VERBOSE_RE);
  if (verboseMatch) return parseBudgetMatch(verboseMatch[1]!, verboseMatch[2]!);
  return null;
}

/**
 * 查找文本中所有 token 预算表达式的位置
 */
export function findTokenBudgetPositions(
  text: string,
): Array<{ start: number; end: number }> {
  const positions: Array<{ start: number; end: number }> = [];
  const startMatch = text.match(SHORTHAND_START_RE);
  if (startMatch) {
    const offset =
      startMatch.index! +
      startMatch[0].length -
      startMatch[0].trimStart().length;
    positions.push({
      start: offset,
      end: startMatch.index! + startMatch[0].length,
    });
  }
  const endMatch = text.match(SHORTHAND_END_RE);
  if (endMatch) {
    const endStart = endMatch.index! + 1; // +1: 正则包含前导 \s
    const alreadyCovered = positions.some(
      p => endStart >= p.start && endStart < p.end,
    );
    if (!alreadyCovered) {
      positions.push({
        start: endStart,
        end: endMatch.index! + endMatch[0].length,
      });
    }
  }
  for (const match of text.matchAll(VERBOSE_RE_G)) {
    positions.push({ start: match.index, end: match.index + match[0].length });
  }
  return positions;
}

/**
 * 生成预算继续消息
 */
export function getBudgetContinuationMessage(
  pct: number,
  turnTokens: number,
  budget: number,
): string {
  const fmt = (n: number): string => new Intl.NumberFormat('en-US').format(n);
  return `Stopped at ${pct}% of token target (${fmt(turnTokens)} / ${fmt(budget)}). Keep working \u2014 do not summarize.`;
}
