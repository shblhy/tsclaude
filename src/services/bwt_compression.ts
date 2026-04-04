// Burrows-Wheeler Transform: reversible permutation that groups similar chars

export interface BWTResult { transformed: string; primaryIndex: number; }

export function bwtEncode(s: string): BWTResult {
  const n = s.length;
  // Build all rotations sorted
  const indices = Array.from({ length: n }, (_, i) => i);
  indices.sort((a, b) => {
    for (let i = 0; i < n; i++) {
      const ca = s[(a + i) % n], cb = s[(b + i) % n];
      if (ca < cb) return -1;
      if (ca > cb) return 1;
    }
    return 0;
  });

  const transformed = indices.map(i => s[(i + n - 1) % n]).join("");
  const primaryIndex = indices.indexOf(0);
  return { transformed, primaryIndex };
}

export function bwtDecode(transformed: string, primaryIndex: number): string {
  const n = transformed.length;
  // Build LF mapping: last column L = transformed, first column F = sorted(L)
  const L = transformed.split("");
  const F = [...L].sort();

  // Count rank of each char in L and F to build LF mapping
  const lf = new Int32Array(n);
  const rankF = new Map<string, number>();
  const rankL = new Map<string, number>();

  // Assign rank to F entries
  const fRank: number[] = new Array(n);
  for (let i = 0; i < n; i++) {
    const c = F[i];
    const r = rankF.get(c) ?? 0;
    fRank[i] = r;
    rankF.set(c, r + 1);
  }

  // For each position in L, find matching position in F
  const lRank: number[] = new Array(n);
  for (let i = 0; i < n; i++) {
    const c = L[i];
    const r = rankL.get(c) ?? 0;
    lRank[i] = r;
    rankL.set(c, r + 1);
  }

  // Build F lookup: char + rank -> index in F
  const fIndex = new Map<string, number>();
  for (let i = 0; i < n; i++) {
    fIndex.set(`${F[i]}:${fRank[i]}`, i);
  }

  for (let i = 0; i < n; i++) {
    lf[i] = fIndex.get(`${L[i]}:${lRank[i]}`)!;
  }

  // Reconstruct original string
  const result: string[] = [];
  let row = primaryIndex;
  for (let i = 0; i < n; i++) {
    result.push(F[row]);
    row = lf[row];
  }
  return result.join("");
}
