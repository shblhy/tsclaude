/**
 * TextTokenizer - 文本分词器
 *
 * 支持：
 * - 基于空白/标点分词
 * - 自定义分隔符
 * - 词频统计
 * - 停用词过滤
 */

export interface TokenizerOptions {
  /** 停用词列表 */
  stopWords?: Set<string>;
  /** 是否转为小写（默认 true） */
  lowercase?: boolean;
  /** 自定义分隔符正则（默认按空白+标点） */
  delimiter?: RegExp;
}

export interface TokenStats {
  tokens: string[];
  frequencies: Map<string, number>;
  uniqueCount: number;
  totalCount: number;
}

export class TextTokenizer {
  private readonly stopWords: Set<string>;
  private readonly lowercase: boolean;
  private readonly delimiter: RegExp;

  constructor(options: TokenizerOptions = {}) {
    this.stopWords = options.stopWords ?? new Set();
    this.lowercase = options.lowercase ?? true;
    this.delimiter = options.delimiter ?? /[\s\p{P}]+/u;
  }

  /** 分词并过滤停用词 */
  tokenize(text: string): string[] {
    let processed = this.lowercase ? text.toLowerCase() : text;
    return processed
      .split(this.delimiter)
      .map(t => t.trim())
      .filter(t => t.length > 0 && !this.stopWords.has(t));
  }

  /** 分词并返回统计信息 */
  analyze(text: string): TokenStats {
    const tokens = this.tokenize(text);
    const frequencies = new Map<string, number>();
    for (const token of tokens) {
      frequencies.set(token, (frequencies.get(token) ?? 0) + 1);
    }
    return {
      tokens,
      frequencies,
      uniqueCount: frequencies.size,
      totalCount: tokens.length,
    };
  }

  /** 按词频排序，返回 [word, count] 数组 */
  topN(text: string, n: number): [string, number][] {
    const { frequencies } = this.analyze(text);
    return Array.from(frequencies.entries())
      .sort((a, b) => b[1] - a[1])
      .slice(0, n);
  }
}
