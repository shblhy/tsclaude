/**
 * ParserCombinators - 解析器组合子
 *
 * 函数式解析器组合子库，用于构建复杂的解析逻辑。
 * 支持基本解析器和组合操作（sequence, choice, many, optional）。
 */

export interface ParseResult<T> {
  success: boolean;
  value?: T;
  remaining: string;
  error?: string;
}

export type Parser<T> = (input: string) => ParseResult<T>;

/** 解析单个字符 */
export function char(c: string): Parser<string> {
  return (input) => {
    if (input[0] === c) {
      return { success: true, value: c, remaining: input.slice(1) };
    }
    return { success: false, remaining: input, error: `Expected '${c}' but got '${input[0] ?? 'EOF'}'` };
  };
}

/** 解析满足条件的字符 */
export function satisfy(pred: (c: string) => boolean, name: string = 'char'): Parser<string> {
  return (input) => {
    if (input.length > 0 && pred(input[0])) {
      return { success: true, value: input[0], remaining: input.slice(1) };
    }
    return { success: false, remaining: input, error: `Expected ${name}` };
  };
}

/** 解析数字 */
export const digit: Parser<string> = satisfy(c => c >= '0' && c <= '9', 'digit');

/** 解析字母 */
export const letter: Parser<string> = satisfy(c => /[a-zA-Z]/.test(c), 'letter');

/** 解析空白 */
export const whitespace: Parser<string> = satisfy(c => /\s/.test(c), 'whitespace');

/** 解析固定字符串 */
export function string(s: string): Parser<string> {
  return (input) => {
    if (input.startsWith(s)) {
      return { success: true, value: s, remaining: input.slice(s.length) };
    }
    return { success: false, remaining: input, error: `Expected '${s}'` };
  };
}

/** 顺序组合（序列） */
export function sequence<A, B>(pa: Parser<A>, pb: Parser<B>): Parser<[A, B]> {
  return (input) => {
    const ra = pa(input);
    if (!ra.success) return { success: false, remaining: input, error: ra.error };
    const rb = pb(ra.remaining);
    if (!rb.success) return { success: false, remaining: input, error: rb.error };
    return { success: true, value: [ra.value!, rb.value!], remaining: rb.remaining };
  };
}

/** 选择组合（first successful） */
export function choice<T>(...parsers: Parser<T>[]): Parser<T> {
  return (input) => {
    for (const p of parsers) {
      const r = p(input);
      if (r.success) return r;
    }
    return { success: false, remaining: input, error: 'All choices failed' };
  };
}

/** 零次或多次匹配 */
export function many<T>(parser: Parser<T>): Parser<T[]> {
  return (input) => {
    const values: T[] = [];
    let remaining = input;
    while (true) {
      const r = parser(remaining);
      if (!r.success) break;
      values.push(r.value!);
      remaining = r.remaining;
    }
    return { success: true, value: values, remaining };
  };
}

/** 可选匹配 */
export function optional<T>(parser: Parser<T>): Parser<T | null> {
  return (input) => {
    const r = parser(input);
    if (r.success) return r as ParseResult<T>;
    return { success: true, value: null, remaining: input };
  };
}

/** 映射解析结果 */
export function map<T, U>(parser: Parser<T>, fn: (v: T) => U): Parser<U> {
  return (input) => {
    const r = parser(input);
    if (!r.success) return { success: false, remaining: input, error: r.error };
    return { success: true, value: fn(r.value!), remaining: r.remaining };
  };
}
