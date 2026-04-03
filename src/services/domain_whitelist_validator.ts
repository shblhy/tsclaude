/**
 * 第4层：工具层 - WebFetch 域名白名单验证器
 *
 * 对应 Claude Code 的 WebFetchTool 域名白名单检查
 * 验证 URL 是否在允许的域名列表中，支持通配符
 */

export class DomainWhitelistValidator {
  private _domains: Set<string>;

  constructor(allowedDomains: string[]) {
    this._domains = new Set(allowedDomains.map(d => d.toLowerCase()));
  }

  /**
   * 判断 URL 是否在白名单中
   */
  isAllowed(url: string): boolean {
    const hostname = this._extractHostname(url);
    if (!hostname) return false;
    return this._matchesDomain(hostname);
  }

  /**
   * 若 URL 被拒绝，返回被拒绝的域名；若被允许，返回 null
   */
  getBlockedDomain(url: string): string | null {
    const hostname = this._extractHostname(url);
    if (!hostname) return null;
    if (this._matchesDomain(hostname)) return null;
    return hostname;
  }

  /** 动态添加白名单域名 */
  addDomain(domain: string): void {
    this._domains.add(domain.toLowerCase());
  }

  /** 动态移除白名单域名 */
  removeDomain(domain: string): void {
    this._domains.delete(domain.toLowerCase());
  }

  private _extractHostname(url: string): string | null {
    if (!url) return null;
    try {
      return new URL(url).hostname.toLowerCase();
    } catch {
      return null;
    }
  }

  private _matchesDomain(hostname: string): boolean {
    if (this._domains.size === 0) return false;

    for (const pattern of this._domains) {
      if (this._patternMatches(pattern, hostname)) return true;
    }
    return false;
  }

  private _patternMatches(pattern: string, hostname: string): boolean {
    // 完全通配符：匹配所有
    if (pattern === '*') return true;

    // 子域名通配符：*.example.com 匹配 api.example.com
    if (pattern.startsWith('*.')) {
      const base = pattern.slice(2); // 去掉 '*.'
      return hostname.endsWith('.' + base);
    }

    // 精确匹配（大小写不敏感，已在存储时 toLowerCase）
    return pattern === hostname;
  }
}
