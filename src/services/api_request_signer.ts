/**
 * 第3层：服务层 - API 请求签名器
 *
 * 对应 Claude Code 的 API 请求头构建
 * 构建标准 Anthropic API 请求头，支持 API key 和 Bearer token 两种方式
 */

const DEFAULT_ANTHROPIC_VERSION = '2023-06-01';

export interface ApiRequestSignerOptions {
  apiKey?: string;
  bearerToken?: string;
  anthropicVersion?: string;
  extraHeaders?: Record<string, string>;
}

export class ApiRequestSigner {
  private _betas: string[] = [];
  private readonly _opts: ApiRequestSignerOptions;

  constructor(opts: ApiRequestSignerOptions) {
    this._opts = opts;
  }

  get isApiKeyAuth(): boolean {
    return !!this._opts.apiKey && !this._opts.bearerToken;
  }

  get isBearerAuth(): boolean {
    return !!this._opts.bearerToken;
  }

  addBeta(beta: string): void {
    this._betas.push(beta);
  }

  clearBetas(): void {
    this._betas = [];
  }

  buildHeaders(): Record<string, string | undefined> {
    const headers: Record<string, string | undefined> = {
      'content-type': 'application/json',
      'anthropic-version': this._opts.anthropicVersion ?? DEFAULT_ANTHROPIC_VERSION,
    };

    if (this._opts.apiKey) {
      headers['x-api-key'] = this._opts.apiKey;
    }

    if (this._opts.bearerToken) {
      headers['authorization'] = `Bearer ${this._opts.bearerToken}`;
    }

    if (this._betas.length > 0) {
      headers['anthropic-beta'] = this._betas.join(',');
    }

    if (this._opts.extraHeaders) {
      Object.assign(headers, this._opts.extraHeaders);
    }

    return headers;
  }
}
