export interface PalindromeOptions {
  ignoreCase?: boolean;
  ignoreSpaces?: boolean;
}

export function isPalindrome(s: string, options: PalindromeOptions = {}): boolean {
  let str = s;
  if (options.ignoreCase) str = str.toLowerCase();
  if (options.ignoreSpaces) str = str.replace(/[^a-z0-9]/gi, '').toLowerCase();
  const n = str.length;
  for (let i = 0; i < Math.floor(n / 2); i++) {
    if (str[i] !== str[n - 1 - i]) return false;
  }
  return true;
}

export function longestPalindrome(s: string): string {
  if (s.length === 0) return '';
  let start = 0;
  let maxLen = 1;

  function expand(l: number, r: number): void {
    while (l >= 0 && r < s.length && s[l] === s[r]) {
      if (r - l + 1 > maxLen) {
        maxLen = r - l + 1;
        start = l;
      }
      l--;
      r++;
    }
  }

  for (let i = 0; i < s.length; i++) {
    expand(i, i);
    expand(i, i + 1);
  }

  return s.substring(start, start + maxLen);
}

export function countPalindromes(s: string): number {
  let count = 0;

  function expand(l: number, r: number): void {
    while (l >= 0 && r < s.length && s[l] === s[r]) {
      count++;
      l--;
      r++;
    }
  }

  for (let i = 0; i < s.length; i++) {
    expand(i, i);
    expand(i, i + 1);
  }

  return count;
}
