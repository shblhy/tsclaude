/**
 * Vigenere Cipher
 *
 * A polyalphabetic substitution cipher that uses a keyword to determine the
 * shift for each letter position.  Non-alphabetic characters are passed through
 * unchanged; the key index advances only on alphabetic characters.
 */

function applyVigenere(s: string, key: string, decrypt: boolean): string {
  const k = key.replace(/[^a-zA-Z]/g, "").toUpperCase();
  if (k.length === 0) return s;
  let ki = 0;
  return s.replace(/[a-zA-Z]/g, (ch) => {
    const upper = ch >= "a";
    const base = upper ? 97 : 65;
    const shift = k[ki++ % k.length].charCodeAt(0) - 65;
    const adj = decrypt ? 26 - shift : shift;
    return String.fromCharCode(((ch.charCodeAt(0) - base + adj) % 26) + base);
  });
}

/** Encrypts s using the Vigenere cipher with the given key. */
export function vigenereEncrypt(s: string, key: string): string {
  return applyVigenere(s, key, false);
}

/** Decrypts s using the Vigenere cipher with the given key. */
export function vigenereDecrypt(s: string, key: string): string {
  return applyVigenere(s, key, true);
}
