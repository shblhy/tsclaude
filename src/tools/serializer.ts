/**
 * 第4层：工具层 - 序列化工具
 *
 * 对应 Claude Code 的 src/tools/serializer.ts
 *
 * 功能：
 * - JSON 序列化/反序列化
 * - Query String 序列化/反序列化
 * - FormData 转换
 * - CSV 序列化
 */

export class Serializer {
  static toJSON(obj: any): string {
    return JSON.stringify(obj);
  }

  static fromJSON<T>(json: string): T {
    return JSON.parse(json);
  }

  static toQueryString(obj: Record<string, string>): string {
    return Object.entries(obj)
      .map(([key, value]) => `${encodeURIComponent(key)}=${encodeURIComponent(value)}`)
      .join('&');
  }

  static fromQueryString(query: string): Record<string, string> {
    const result: Record<string, string> = {};
    const pairs = query.split('&');
    for (const pair of pairs) {
      const [key, value] = pair.split('=');
      if (key) result[decodeURIComponent(key)] = decodeURIComponent(value || '');
    }
    return result;
  }

  static toFormData(obj: Record<string, string>): FormData {
    const formData = new FormData();
    for (const [key, value] of Object.entries(obj)) {
      formData.append(key, value);
    }
    return formData;
  }

  static toCSV(data: Record<string, any>[]): string {
    if (data.length === 0) return '';
    const headers = Object.keys(data[0]);
    const rows = data.map((row) => headers.map((h) => row[h]).join(','));
    return [headers.join(','), ...rows].join('\n');
  }
}
