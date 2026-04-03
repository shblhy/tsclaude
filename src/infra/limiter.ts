export class Limiter {
  static string(str: string, maxLength: number): string {
    return str.slice(0, maxLength);
  }

  static array<T>(arr: T[], maxLength: number): T[] {
    return arr.slice(0, maxLength);
  }

  static number(num: number, min: number, max: number): number {
    return Math.min(Math.max(num, min), max);
  }

  static ellipsis(str: string, maxLength: number): string {
    if (str.length <= maxLength) return str;
    return str.slice(0, maxLength - 3) + '...';
  }
}
