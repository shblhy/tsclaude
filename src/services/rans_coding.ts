/**
 * rANS (range Asymmetric Numeral Systems) Entropy Coder
 *
 * ANS is a family of entropy coding methods by Jarek Duda (2009).
 * rANS (range ANS) is used in zstd, LZFSE, and many modern codecs.
 *
 * Key idea: encode symbols by transforming an integer state.
 * The state x encodes the information about previously seen symbols.
 *
 * Given symbol s with frequency f[s] out of M total:
 * - Encoding: x' = (x / f[s]) * M + cumFreq[s] + (x % f[s])
 * - Decoding: recover s from x, then x = f[s] * (x / M) + (x % M) - cumFreq[s]
 *
 * This implementation uses JavaScript's BigInt for arbitrary precision state.
 */

/**
 * Encode a sequence of symbols using rANS
 * @param symbols - array of symbol indices
 * @param freqs - frequency table (must sum to a power of 2 for efficiency)
 * @returns final state as a BigInt
 */
export function rANSEncode(symbols: number[], freqs: number[]): bigint {
  if (symbols.length === 0) return 1n;

  const M = freqs.reduce((a, b) => a + b, 0);
  const cumFreqs = computeCumFreqs(freqs);

  // Initial state
  let x = BigInt(M); // start with state = M

  // Encode symbols in reverse order (so decoder reads forward)
  for (let i = symbols.length - 1; i >= 0; i--) {
    const s = symbols[i];
    const fs = BigInt(freqs[s]);
    const Mbig = BigInt(M);
    const cumFs = BigInt(cumFreqs[s]);

    // rANS encoding step
    x = (x / fs) * Mbig + cumFs + (x % fs);
  }

  return x;
}

/**
 * Decode a sequence of symbols from rANS state
 * @param state - encoded state (BigInt)
 * @param freqs - frequency table
 * @param n - number of symbols to decode
 * @returns decoded symbol array
 */
export function rANSDecode(
  state: bigint,
  freqs: number[],
  n: number
): number[] {
  if (n === 0) return [];

  const M = freqs.reduce((a, b) => a + b, 0);
  const cumFreqs = computeCumFreqs(freqs);
  const Mbig = BigInt(M);

  const result: number[] = new Array(n);
  let x = state;

  for (let i = 0; i < n; i++) {
    // Find symbol from current state
    const slot = Number(x % Mbig);
    const s = findSymbol(slot, cumFreqs, freqs);

    result[i] = s;

    // rANS decoding step: reverse the encoding
    const fs = BigInt(freqs[s]);
    const cumFs = BigInt(cumFreqs[s]);
    x = fs * (x / Mbig) + (x % Mbig) - cumFs;
  }

  return result;
}

function computeCumFreqs(freqs: number[]): number[] {
  const cum = [0];
  for (let i = 0; i < freqs.length - 1; i++) {
    cum.push(cum[i] + freqs[i]);
  }
  return cum;
}

function findSymbol(slot: number, cumFreqs: number[], freqs: number[]): number {
  // Binary search for the symbol whose cumFreq range contains slot
  let lo = 0;
  let hi = freqs.length - 1;
  while (lo < hi) {
    const mid = (lo + hi + 1) >> 1;
    if (cumFreqs[mid] <= slot) lo = mid;
    else hi = mid - 1;
  }
  return lo;
}
