export class BridgeAuthTokenManager {
  private token: string | null = null;

  setToken(token: string): void {
    this.token = token;
  }

  hasToken(): boolean {
    return this.token !== null && this.token.length > 0;
  }

  getToken(): string | null {
    return this.token;
  }

  buildAuthHeader(): { Authorization: string } {
    return { Authorization: this.token ? `Bearer ${this.token}` : '' };
  }

  clear(): void {
    this.token = null;
  }

  isExpired(jwt: string): boolean {
    const parts = jwt.split('.');
    if (parts.length !== 3) return false;
    try {
      const payload = JSON.parse(Buffer.from(parts[1], 'base64').toString());
      if (typeof payload.exp !== 'number') return false;
      return payload.exp < Math.floor(Date.now() / 1000);
    } catch {
      return false;
    }
  }
}
