/**
 * URL 参数解析器
 *
 * 解析和构建 URL 查询字符串。
 * 功能：
 * - parse(query) 解析查询字符串为对象
 * - stringify(params) 构建查询字符串
 * - 自动 URL 编码/解码
 * - 支持 ? 前缀（自动去除）
 * - 重复参数取最后一个
 * - 无值参数值为空字符串
 */

/** 查询参数对象 */
export type QueryParams = Record<string, string>;

/**
 * URL 参数解析器
 */
export class UrlQueryParser {
  /**
   * 解析查询字符串为对象
   */
  static parse(query: string): QueryParams {
    const params: QueryParams = {};

    // 去除 ? 前缀
    const cleanQuery = query.startsWith('?') ? query.slice(1) : query;

    if (!cleanQuery) return params;

    // 分割参数
    const pairs = cleanQuery.split('&');
    for (const pair of pairs) {
      const [key, value] = pair.split('=');
      if (key) {
        params[decodeURIComponent(key)] = value ? decodeURIComponent(value) : '';
      }
    }

    return params;
  }

  /**
   * 构建查询字符串（不含 ? 前缀）
   */
  static stringify(params: QueryParams): string {
    const pairs: string[] = [];

    for (const [key, value] of Object.entries(params)) {
      const encodedKey = encodeURIComponent(key);
      const encodedValue = encodeURIComponent(value);
      pairs.push(`${encodedKey}=${encodedValue}`);
    }

    return pairs.join('&');
  }
}
