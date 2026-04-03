/**
 * AuthManager - 认证令牌管理
 *
 * 管理 API Key 的存储、验证和安全显示
 */

export interface AuthToken {
  value: string;
  expiresAt?: number;
}

export class AuthManager {
  private apiKey: string | null = null;

  setApiKey(key: string): void {
    this.apiKey = key;
  }

  getApiKey(): string | null {
    return this.apiKey;
  }

  clearApiKey(): void {
    this.apiKey = null;
  }

  isAuthenticated(): boolean {
    return this.apiKey !== null && this.isValidApiKey(this.apiKey);
  }

  isValidApiKey(key: string): boolean {
    if (!key) return false;
    return key.startsWith('sk-ant-');
  }

  isTokenExpired(token: AuthToken): boolean {
    if (token.expiresAt === undefined) return false;
    return Date.now() >= token.expiresAt;
  }

  getMaskedApiKey(): string | null {
    if (!this.apiKey) return null;
    const key = this.apiKey;
    if (key.length <= 8) return '****';
    // Show prefix up to last 4, mask the end
    const prefix = key.slice(0, key.length - 4);
    return prefix + '****';
  }
}
