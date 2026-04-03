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

  static objectKeys<T extends Record<string, any>>(obj: T, maxKeys: number): Partial<T> {
    const keys = Object.keys(obj).slice(0, maxKeys);
    const result: Partial<T> = {};
    for (const key of keys) {
      result[key as keyof T] = obj[key];
    }
    return result;
  }

  static decimal(num: number, places: number): number {
    const factor = Math.pow(10, places);
    return Math.round(num * factor) / factor;
  }

  static words(str: string, maxWords: number): string {
    return str.split(' ').slice(0, maxWords).join(' ');
  }

  static ellipsis(str: string, maxLength: number): string {
    if (str.length <= maxLength) return str;
    return str.slice(0, maxLength - 3) + '...';
  }
}
