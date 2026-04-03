/**
 * 第5层：基础设施层 - OAuth 令牌存储与生命周期管理
 *
 * 功能：
 * 1. 内存中存储 access/refresh token 及过期时间
 * 2. 过期检测（支持提前缓冲窗口）
 * 3. 通过注入的 refresh 函数自动刷新
 * 4. 刷新失败清除令牌
 * 5. 并发刷新请求合并（单一 in-flight Promise）
 */

export interface TokenSet {
  accessToken: string;
  refreshToken: string;
  expiresAt: number; // Unix ms
}

export type RefreshFn = (refreshToken: string) => Promise<TokenSet>;

export interface OAuthTokenManagerOptions {
  /** 过期缓冲时间（ms），在实际过期前提前视为过期（默认 30s） */
  expiryBufferMs?: number;
  /** 刷新函数，传入 refresh_token，返回新的 TokenSet */
  refreshFn?: RefreshFn;
}

export class OAuthTokenManager {
  private _tokens: TokenSet | null = null;
  private readonly _expiryBufferMs: number;
  private readonly _refreshFn: RefreshFn | undefined;

  /** 当前进行中的刷新 Promise（用于并发合并） */
  private _refreshInFlight: Promise<TokenSet | null> | null = null;

  constructor(options: OAuthTokenManagerOptions = {}) {
    this._expiryBufferMs = options.expiryBufferMs ?? 30_000;
    this._refreshFn = options.refreshFn;
  }

  /** 存储令牌集 */
  setTokens(tokens: TokenSet): void {
    this._tokens = { ...tokens };
  }

  /** 获取当前令牌集（可能为 null） */
  getTokens(): TokenSet | null {
    return this._tokens ? { ...this._tokens } : null;
  }

  /** 清除所有令牌 */
  clearTokens(): void {
    this._tokens = null;
  }

  /**
   * 检查当前 access token 是否已过期（含缓冲窗口）
   * 无令牌时返回 true
   */
  isExpired(): boolean {
    if (!this._tokens) return true;
    return Date.now() >= this._tokens.expiresAt - this._expiryBufferMs;
  }

  /**
   * 计算令牌剩余秒数（不含缓冲）
   * 无令牌时返回 null
   */
  remainingSeconds(): number | null {
    if (!this._tokens) return null;
    const ms = this._tokens.expiresAt - Date.now();
    return Math.max(0, Math.floor(ms / 1000));
  }

  /**
   * 确保令牌有效：
   * - 未过期 → 直接返回
   * - 已过期 → 调用 refreshFn 刷新
   * - 刷新失败 → 清除令牌，返回 null
   * - 并发调用 → 合并为同一次刷新
   */
  async ensureFresh(): Promise<TokenSet | null> {
    if (!this.isExpired()) {
      return this.getTokens();
    }

    // 合并并发刷新
    if (this._refreshInFlight) {
      return this._refreshInFlight;
    }

    this._refreshInFlight = this._doRefresh().finally(() => {
      this._refreshInFlight = null;
    });

    return this._refreshInFlight;
  }

  // ── private ──────────────────────────────────────────

  private async _doRefresh(): Promise<TokenSet | null> {
    const current = this._tokens;
    if (!current || !this._refreshFn) {
      this.clearTokens();
      return null;
    }

    try {
      const newTokens = await this._refreshFn(current.refreshToken);
      this.setTokens(newTokens);
      return { ...newTokens };
    } catch {
      this.clearTokens();
      return null;
    }
  }
}
