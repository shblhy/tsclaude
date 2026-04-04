/** TF-IDF: Term Frequency-Inverse Document Frequency for text similarity and search */
export class TFIDF {
  private docs: Map<string, Map<string, number>> = new Map(); // docId -> term -> tf
  private docFreq: Map<string, number> = new Map();           // term -> # docs containing it
  private docCount = 0;

  /** Add a document with its tokenized terms */
  addDocument(id: string, terms: string[]): void {
    const tf = new Map<string, number>();
    for (const t of terms) tf.set(t, (tf.get(t) ?? 0) + 1);
    // Normalize TF by document length
    for (const [t, cnt] of tf) tf.set(t, cnt / terms.length);
    this.docs.set(id, tf);
    this.docCount++;
    // Update document frequency
    for (const t of tf.keys()) {
      this.docFreq.set(t, (this.docFreq.get(t) ?? 0) + 1);
    }
  }

  /** TF-IDF score for a single term in a document */
  score(docId: string, term: string): number {
    const tf = this.docs.get(docId)?.get(term) ?? 0;
    const df = this.docFreq.get(term) ?? 0;
    if (tf === 0 || df === 0) return 0;
    const idf = Math.log((this.docCount + 1) / (df + 1)) + 1; // smoothed
    return tf * idf;
  }

  /** Compute document vector as sum of TF-IDF scores for query terms */
  docScore(docId: string, queryTerms: string[]): number {
    return queryTerms.reduce((s, t) => s + this.score(docId, t), 0);
  }

  /** Search and rank all documents by relevance to query terms */
  search(queryTerms: string[], topK = this.docCount): string[] {
    const scores: { id: string; score: number }[] = [];
    for (const id of this.docs.keys()) {
      scores.push({ id, score: this.docScore(id, queryTerms) });
    }
    scores.sort((a, b) => b.score - a.score);
    return scores.slice(0, topK).map(x => x.id);
  }

  /** Get TF-IDF vector for a document (only for query terms) */
  vector(docId: string, terms: string[]): number[] {
    return terms.map(t => this.score(docId, t));
  }
}
