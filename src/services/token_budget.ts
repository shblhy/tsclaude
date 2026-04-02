/**
 * 第3层：服务层 - Token Budget 解析器
 *
 * 对应 Claude Code 的 tokenBudget.ts
 *
 * 核心职责：
 * - 解析用户的 token 预算请求
 * - 支持简写格式："+500k"、"+2M"（开头或结尾）
 * - 支持详细格式："use 500k tokens"、"spend 2M tokens"
 * - 查找预算文本在输入中的位置（用于 UI 高亮或剥离）
 * - 生成继续工作的提示消息
 */

// 简写格式（+500k），锚定在开头
const SHORTHAND_START_RE = /^\s*\+(\d+(?:\.\d+)?)\s*(k|m|b)\b/i;
// 简写格式，锚定在结尾（前导空格匹配）
const SHORTHAND_END_RE = /\s\+(\d+(?:\.\d+)?)\s*(k|m|b)\s*[.!?]?\s*$/i;
// 详细格式（use/spend 2M tokens），任意位置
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
 * 从用户输入中解析 token 预算
 * 返回 token 数量，无匹配返回 null
 *
 * 支持格式：
 * - "+500k"、"+2M"、"+1b"（开头或结尾）
 * - "use 500k tokens"、"spend 2M tokens"（任意位置）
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
 * 查找所有 token 预算文本在输入中的位置
 * 用于 UI 高亮或从用户输入中剥离预算指令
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
 * 生成预算进度提示消息
 * 用于在 token 预算未耗尽时提示模型继续工作
 */
export function getBudgetContinuationMessage(
  pct: number,
  turnTokens: number,
  budget: number,
): string {
  const fmt = (n: number): string => new Intl.NumberFormat('en-US').format(n);
  return `Stopped at ${pct}% of token target (${fmt(turnTokens)} / ${fmt(budget)}). Keep working \u2014 do not summarize.`;
}
