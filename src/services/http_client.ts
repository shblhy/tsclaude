/**
 * 第3层：服务层 - HTTP 客户端
 *
 * 核心职责：
 * - 封装 fetch API
 * - 支持超时、请求头、查询参数
 */

export interface HttpClientOptions {
  baseURL?: string;
  timeout?: number;
  headers?: Record<string, string>;
}

export interface RequestOptions {
  params?: Record<string, any>;
  headers?: Record<string, string>;
  timeout?: number;
}

export interface HttpResponse<T = any> {
  status: number;
  data: T;
  headers: Headers;
}

export class HttpClient {
  private baseURL: string;
  private timeout: number;
  private headers: Record<string, string>;

  constructor(options: HttpClientOptions = {}) {
    this.baseURL = options.baseURL ?? '';
    this.timeout = options.timeout ?? 30000;
    this.headers = options.headers ?? {};
  }

  async get<T = any>(path: string, options: RequestOptions = {}): Promise<HttpResponse<T>> {
    return this.request<T>('GET', path, undefined, options);
  }

  async post<T = any>(path: string, body?: any, options: RequestOptions = {}): Promise<HttpResponse<T>> {
    return this.request<T>('POST', path, body, options);
  }

  async put<T = any>(path: string, body?: any, options: RequestOptions = {}): Promise<HttpResponse<T>> {
    return this.request<T>('PUT', path, body, options);
  }

  async delete<T = any>(path: string, options: RequestOptions = {}): Promise<HttpResponse<T>> {
    return this.request<T>('DELETE', path, undefined, options);
  }

  private async request<T>(
    method: string,
    path: string,
    body?: any,
    options: RequestOptions = {},
  ): Promise<HttpResponse<T>> {
    const url = this.buildURL(path, options.params);
    const timeout = options.timeout ?? this.timeout;

    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), timeout);

    try {
      const response = await fetch(url, {
        method,
        headers: {
          ...this.headers,
          ...options.headers,
          ...(body ? { 'Content-Type': 'application/json' } : {}),
        },
        body: body ? JSON.stringify(body) : undefined,
        signal: controller.signal,
      });

      const data = await response.json();

      return {
        status: response.status,
        data,
        headers: response.headers,
      };
    } finally {
      clearTimeout(timer);
    }
  }

  private buildURL(path: string, params?: Record<string, any>): string {
    const url = this.baseURL + path;
    if (!params) return url;

    const query = new URLSearchParams();
    for (const [key, value] of Object.entries(params)) {
      query.append(key, String(value));
    }

    return `${url}?${query.toString()}`;
  }
}
