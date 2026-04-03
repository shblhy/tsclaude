export class Normalizer {
  static toRange(values: number[]): number[] {
    const min = Math.min(...values);
    const max = Math.max(...values);
    const range = max - min;
    return values.map(v => (v - min) / range);
  }

  static string(str: string): string {
    return str.trim().toLowerCase().replace(/\s+/g, ' ');
  }

  static whitespace(str: string): string {
    return str.replace(/\s+/g, ' ').trim();
  }

  static email(email: string): string {
    return email.trim().toLowerCase();
  }

  static phone(phone: string): string {
    return phone.replace(/\D/g, '');
  }
}
