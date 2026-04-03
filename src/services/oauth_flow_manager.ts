import { createHash, randomBytes } from 'node:crypto';

export interface OAuthConfig {
  clientId: string;
  redirectUri: string;
  authorizationEndpoint: string;
  tokenEndpoint: string;
  scopes: string[];
  usePKCE?: boolean;
}

export interface AuthUrlResult {
  url: string;
  state: string;
  codeVerifier?: string;
}

export class OAuthFlowManager {
  private config: OAuthConfig;
  private pendingState: string | null = null;

  constructor(config: OAuthConfig) {
    this.config = config;
  }

  buildAuthorizationUrl(): AuthUrlResult {
    const state = randomBytes(16).toString('hex');
    this.pendingState = state;

    const params: Record<string, string> = {
      client_id: this.config.clientId,
      redirect_uri: this.config.redirectUri,
      response_type: 'code',
      scope: this.config.scopes.join(' '),
      state,
    };

    let codeVerifier: string | undefined;

    if (this.config.usePKCE) {
      codeVerifier = randomBytes(32).toString('base64url');
      const challenge = createHash('sha256').update(codeVerifier).digest('base64url');
      params['code_challenge'] = challenge;
      params['code_challenge_method'] = 'S256';
    }

    const qs = Object.entries(params)
      .map(([k, v]) => `${encodeURIComponent(k)}=${encodeURIComponent(v)}`)
      .join('&');

    const url = `${this.config.authorizationEndpoint}?${qs}`;
    return { url, state, codeVerifier };
  }

  validateState(state: string): boolean {
    if (this.pendingState === state) {
      this.pendingState = null;
      return true;
    }
    return false;
  }

  hasPendingFlow(): boolean {
    return this.pendingState !== null;
  }

  clearFlow(): void {
    this.pendingState = null;
  }
}
