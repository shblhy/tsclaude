/**
 * Number to Words converter supporting integers up to billions.
 */

const ones = ["", "one", "two", "three", "four", "five", "six", "seven", "eight", "nine",
  "ten", "eleven", "twelve", "thirteen", "fourteen", "fifteen", "sixteen", "seventeen",
  "eighteen", "nineteen"];
const tens = ["", "", "twenty", "thirty", "forty", "fifty", "sixty", "seventy", "eighty", "ninety"];

function helper(n: number): string {
  if (n === 0) return "";
  if (n < 20) return ones[n];
  if (n < 100) {
    const t = tens[Math.floor(n / 10)];
    const o = ones[n % 10];
    return o ? `${t} ${o}` : t;
  }
  if (n < 1000) {
    const rest = helper(n % 100);
    return rest ? `${ones[Math.floor(n / 100)]} hundred ${rest}` : `${ones[Math.floor(n / 100)]} hundred`;
  }
  if (n < 1_000_000) {
    const rest = helper(n % 1000);
    return rest ? `${helper(Math.floor(n / 1000))} thousand ${rest}` : `${helper(Math.floor(n / 1000))} thousand`;
  }
  if (n < 1_000_000_000) {
    const rest = helper(n % 1_000_000);
    return rest ? `${helper(Math.floor(n / 1_000_000))} million ${rest}` : `${helper(Math.floor(n / 1_000_000))} million`;
  }
  const rest = helper(n % 1_000_000_000);
  return rest ? `${helper(Math.floor(n / 1_000_000_000))} billion ${rest}` : `${helper(Math.floor(n / 1_000_000_000))} billion`;
}

export function numberToWords(n: number): string {
  if (n === 0) return "zero";
  if (n < 0) return `negative ${helper(-n)}`;
  return helper(n);
}
