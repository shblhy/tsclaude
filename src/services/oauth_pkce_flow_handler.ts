import { randomBytes, createHash } from "node:crypto";

export interface OAuthPkceFlowHandlerOptions {
  clientId: string;
  redirectUri: string;
  authorizationEndpoint?: string;
}

function base64url(buf: Buffer): string {
  return buf.toString("base64").replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
}

export class OAuthPkceFlowHandler {
  private readonly clientId: string;
  private readonly redirectUri: string;
  private readonly authorizationEndpoint: string;

  constructor(opts: OAuthPkceFlowHandlerOptions) {
    this.clientId = opts.clientId;
    this.redirectUri = opts.redirectUri;
    this.authorizationEndpoint =
      opts.authorizationEndpoint ?? "https://claude.ai/oauth/authorize";
  }

  generateCodeVerifier(): string {
    return base64url(randomBytes(32));
  }

  async generateCodeChallenge(verifier: string): Promise<string> {
    const hash = createHash("sha256").update(verifier).digest();
    return base64url(hash);
  }

  async buildAuthorizationUrl(
    scopes: string[]
  ): Promise<{ url: string; state: string; codeVerifier: string }> {
    const codeVerifier = this.generateCodeVerifier();
    const codeChallenge = await this.generateCodeChallenge(codeVerifier);
    const state = base64url(randomBytes(16));

    const params = new URLSearchParams({
      response_type: "code",
      client_id: this.clientId,
      redirect_uri: this.redirectUri,
      scope: scopes.join(" "),
      state,
      code_challenge: codeChallenge,
      code_challenge_method: "S256",
    });

    return {
      url: `${this.authorizationEndpoint}?${params.toString()}`,
      state,
      codeVerifier,
    };
  }

  buildTokenRequest(params: { code: string; codeVerifier: string }): URLSearchParams {
    return new URLSearchParams({
      grant_type: "authorization_code",
      code: params.code,
      code_verifier: params.codeVerifier,
      client_id: this.clientId,
      redirect_uri: this.redirectUri,
    });
  }

  parseCallbackUrl(callbackUrl: string): { code: string | null; state: string; error?: string } {
    const url = new URL(callbackUrl);
    const code = url.searchParams.get("code");
    const state = url.searchParams.get("state") ?? "";
    const error = url.searchParams.get("error");
    if (error) {
      return { code: null, state, error };
    }
    return { code, state };
  }
}
