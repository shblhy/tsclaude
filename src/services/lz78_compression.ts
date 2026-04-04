/**
 * LZ78 Compression Algorithm (Lempel-Ziv 1978)
 *
 * LZ78 is a dictionary-based compression algorithm.
 * It builds a dictionary of phrases incrementally.
 *
 * Encoding:
 * - Maintain a dictionary of seen phrases (initially empty)
 * - Find the longest match in the dictionary for current input
 * - Output (dictionary_index, next_char)
 * - Add new phrase (match + next_char) to dictionary
 *
 * Decoding:
 * - Reconstruct dictionary incrementally from tokens
 * - Each token (index, char) maps to dict[index] + char
 *
 * Time: O(n) average, O(n^2) worst case
 * Space: O(n) dictionary
 */

export type LZ78Token = [number, string]; // (dictionary_index, next_char)

/**
 * LZ78 Encoding
 * Returns array of tokens: [dictionaryIndex, nextChar]
 * dictionaryIndex=0 means "start from empty string"
 */
export function lz78Encode(input: string): LZ78Token[] {
  if (input.length === 0) return [];

  const tokens: LZ78Token[] = [];
  // Dictionary maps phrase -> index (1-based, 0 means empty)
  const dict = new Map<string, number>();
  let dictSize = 0;

  let pos = 0;
  while (pos < input.length) {
    let matchIdx = 0;
    let phrase = "";
    let i = pos;

    // Find longest match in dictionary
    while (i < input.length) {
      const extended = phrase + input[i];
      if (dict.has(extended)) {
        phrase = extended;
        matchIdx = dict.get(extended)!;
        i++;
      } else {
        break;
      }
    }

    if (i >= input.length && phrase.length > 0) {
      // Input ended exactly on a dictionary match, no next char
      // Output (matchIdx, "") - use empty string as sentinel
      tokens.push([matchIdx, ""]);
      // Add phrase to dict but no new character
      // (decoder will handle empty char)
      pos = i;
    } else {
      // Output token: (matchIdx, next char)
      const nextChar = input[i];
      tokens.push([matchIdx, nextChar]);

      // Add new phrase to dictionary
      const newPhrase = phrase + nextChar;
      dictSize++;
      dict.set(newPhrase, dictSize);

      pos = i + 1;
    }
  }

  return tokens;
}

/**
 * LZ78 Decoding
 * Reconstructs original string from token array
 */
export function lz78Decode(tokens: LZ78Token[]): string {
  if (tokens.length === 0) return "";

  const dict: string[] = [""];  // dict[0] = "" (empty string)
  let result = "";

  for (const [idx, char] of tokens) {
    const phrase = dict[idx] + char;
    result += phrase;
    if (char !== "") {
      dict.push(phrase);
    }
  }

  return result;
}
