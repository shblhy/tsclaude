/** BM25 (Okapi BM25): probabilistic relevance scoring for information retrieval */
export interface BM25Options {
  k1?: number; // term saturation (default 1.5)
  b?: number;  // length normalization (default 0.75)
}

export class BM25 {
  private readonly k1: number;
  private readonly b: number;
  private docs: Map<string, Map<string, number>> = new Map(); // docId -> term -> tf
  private docLengths: Map<string, number> = new Map();
  private docFreq: Map<string, number> = new Map();
  private docCount = 0;
  private totalLength = 0;

  constructor(opts: BM25Options = {}) {
    this.k1 = opts.k1 ?? 1.5;
    this.b = opts.b ?? 0.75;
  }

  addDocument(id: string, terms: string[]): void {
    const tf = new Map<string, number>();
    for (const t of terms) tf.set(t, (tf.get(t) ?? 0) + 1);
    this.docs.set(id, tf);
    this.docLengths.set(id, terms.length);
    this.totalLength += terms.length;
    this.docCount++;
    for (const t of tf.keys()) {
      this.docFreq.set(t, (this.docFreq.get(t) ?? 0) + 1);
    }
  }

  private idf(term: string): number {
    const df = this.docFreq.get(term) ?? 0;
    if (df === 0) return 0;
    return Math.log((this.docCount - df + 0.5) / (df + 0.5) + 1);
  }

  scoreDocument(docId: string, queryTerms: string[]): number {
    const tf = this.docs.get(docId);
    if (!tf) return 0;
    const dl = this.docLengths.get(docId)!;
    const avgdl = this.totalLength / this.docCount;
    let score = 0;
    for (const t of queryTerms) {
      const termTf = tf.get(t) ?? 0;
      if (termTf === 0) continue;
      const norm = termTf * (this.k1 + 1) / (termTf + this.k1 * (1 - this.b + this.b * dl / avgdl));
      score += this.idf(t) * norm;
    }
    return score;
  }

  search(queryTerms: string[], topK = this.docCount): string[] {
    const scores: { id: string; score: number }[] = [];
    for (const id of this.docs.keys()) {
      scores.push({ id, score: this.scoreDocument(id, queryTerms) });
    }
    scores.sort((a, b) => b.score - a.score);
    return scores.slice(0, topK).map(x => x.id);
  }
}
