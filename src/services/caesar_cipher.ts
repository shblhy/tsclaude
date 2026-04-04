/**
 * Caesar Cipher
 *
 * A simple substitution cipher that shifts each letter by a fixed amount.
 * Preserves case and non-alphabetic characters.
 * caesarCrack uses letter-frequency analysis (index of coincidence) to
 * identify the most likely shift.
 */

/** Encrypts s by shifting each letter by shift (mod 26). */
export function caesarEncrypt(s: string, shift: number): string {
  const n = ((shift % 26) + 26) % 26;
  return s.replace(/[a-zA-Z]/g, (ch) => {
    const base = ch >= "a" ? 97 : 65;
    return String.fromCharCode(((ch.charCodeAt(0) - base + n) % 26) + base);
  });
}

/** Decrypts s by shifting each letter back by shift. */
export function caesarDecrypt(s: string, shift: number): string {
  return caesarEncrypt(s, 26 - ((shift % 26) + 26) % 26);
}

/**
 * Cracks a Caesar-ciphered string using frequency analysis.
 * Returns the most likely shift and the decrypted plaintext.
 */
export function caesarCrack(ciphertext: string): { shift: number; plaintext: string } {
  // English letter frequencies (a-z)
  const freq = [
    0.082, 0.015, 0.028, 0.043, 0.127, 0.022, 0.020, 0.061, 0.070, 0.002,
    0.008, 0.040, 0.024, 0.067, 0.075, 0.019, 0.001, 0.060, 0.063, 0.091,
    0.028, 0.010, 0.023, 0.001, 0.020, 0.001,
  ];

  // Count letters in ciphertext
  const counts = new Array(26).fill(0);
  let total = 0;
  for (const ch of ciphertext) {
    if (ch >= "A" && ch <= "Z") { counts[ch.charCodeAt(0) - 65]++; total++; }
    else if (ch >= "a" && ch <= "z") { counts[ch.charCodeAt(0) - 97]++; total++; }
  }
  if (total === 0) return { shift: 0, plaintext: ciphertext };

  // Score each possible shift by chi-squared against English frequencies
  let bestShift = 0;
  let bestScore = Infinity;
  for (let s = 0; s < 26; s++) {
    let score = 0;
    for (let i = 0; i < 26; i++) {
      const observed = counts[(i + s) % 26] / total;
      const expected = freq[i];
      score += (observed - expected) ** 2 / expected;
    }
    if (score < bestScore) {
      bestScore = score;
      bestShift = s;
    }
  }

  return { shift: bestShift, plaintext: caesarDecrypt(ciphertext, bestShift) };
}
