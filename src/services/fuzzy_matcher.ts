/**
 * FuzzyMatcher - 模糊匹配器
 *
 * 基于子序列匹配的模糊搜索，支持候选排序。
 */

export class FuzzyMatcher {
  private query: string;

  constructor(query: string) {
    this.query = query.toLowerCase();
  }

  matches(candidate: string): boolean {
    const text = candidate.toLowerCase();
    let qi = 0;
    for (let i = 0; i < text.length && qi < this.query.length; i++) {
      if (text[i] === this.query[qi]) qi++;
    }
    return qi === this.query.length;
  }

  /** Returns a score: higher is better match */
  score(candidate: string): number {
    const text = candidate.toLowerCase();
    let qi = 0;
    let score = 0;
    let consecutive = 0;
    for (let i = 0; i < text.length && qi < this.query.length; i++) {
      if (text[i] === this.query[qi]) {
        consecutive++;
        score += consecutive * 2;
        // bonus for match at start
        if (i === 0 || text[i - 1] === ' ' || text[i - 1] === '_') score += 5;
        qi++;
      } else {
        consecutive = 0;
      }
    }
    if (qi !== this.query.length) return -1;
    // shorter strings with same match score rank higher
    score -= text.length * 0.1;
    return score;
  }

  rank(candidates: string[]): string[] {
    return candidates
      .map((c) => ({ candidate: c, score: this.score(c) }))
      .filter((x) => x.score >= 0)
      .sort((a, b) => b.score - a.score)
      .map((x) => x.candidate);
  }
}
