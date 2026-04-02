/**
 * 第3层：服务层 - Serializer
 *
 * 核心职责：
 * - 对象序列化和反序列化
 * - 支持 Date 等特殊类型
 */

export class Serializer {
  serialize(obj: any): string {
    return JSON.stringify(obj, (key, value) => {
      if (value instanceof Date) {
        return { __type: 'Date', value: value.toISOString() };
      }
      return value;
    });
  }

  deserialize<T = any>(str: string): T {
    return JSON.parse(str, (key, value) => {
      if (value && typeof value === 'object' && value.__type === 'Date') {
        return new Date(value.value);
      }
      return value;
    });
  }
}
