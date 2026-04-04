/**
 * Word Ladder - BFS shortest transformation sequence.
 * Each step changes exactly one letter; each intermediate word must be in wordList.
 */

function diffByOne(a: string, b: string): boolean {
  if (a.length !== b.length) return false;
  let diff = 0;
  for (let i = 0; i < a.length; i++) {
    if (a[i] !== b[i]) diff++;
    if (diff > 1) return false;
  }
  return diff === 1;
}

/** Returns length of shortest transformation sequence, or 0 if none. */
export function wordLadder(beginWord: string, endWord: string, wordList: string[]): number {
  const wordSet = new Set(wordList);
  if (!wordSet.has(endWord) && beginWord !== endWord) {
    // need endWord reachable
    if (!wordList.includes(endWord)) return 0;
  }
  if (beginWord === endWord) return 1;

  const queue: [string, number][] = [[beginWord, 1]];
  const visited = new Set<string>([beginWord]);

  while (queue.length > 0) {
    const [word, steps] = queue.shift()!;
    for (const candidate of wordSet) {
      if (!visited.has(candidate) && diffByOne(word, candidate)) {
        if (candidate === endWord) return steps + 1;
        visited.add(candidate);
        queue.push([candidate, steps + 1]);
      }
    }
  }
  return 0;
}

/** Returns the actual path as array, or null if no path. */
export function wordLadderPath(beginWord: string, endWord: string, wordList: string[]): string[] | null {
  const wordSet = new Set(wordList);
  if (beginWord === endWord) return [beginWord];

  const queue: string[][] = [[beginWord]];
  const visited = new Set<string>([beginWord]);

  while (queue.length > 0) {
    const path = queue.shift()!;
    const word = path[path.length - 1];
    for (const candidate of wordSet) {
      if (!visited.has(candidate) && diffByOne(word, candidate)) {
        const newPath = [...path, candidate];
        if (candidate === endWord) return newPath;
        visited.add(candidate);
        queue.push(newPath);
      }
    }
  }
  return null;
}
