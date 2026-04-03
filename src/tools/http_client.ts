/**
 * 第4层：工具层 - HTTP 客户端
 *
 * 对应 Claude Code 的 src/tools/http_client.ts
 *
 * 功能：
 * - GET/POST/PUT/DELETE 请求
 * - 超时控制
 * - 自定义请求头
 * - 自动 JSON 序列化
 */

export interface HttpClientOptions {
  headers?: Record<string, string>;
  timeout?: number;
}

export interface HttpResponse<T = any> {
  status: number;
  data: T;
  headers: Record<string, string>;
}

export class HttpClient {
  private headers: Record<string, string>;
  private timeout: number;

  constructor(options: HttpClientOptions = {}) {
    this.headers = options.headers ?? {};
    this.timeout = options.timeout ?? 30000;
  }

  async get<T = any>(url: string, headers?: Record<string, string>): Promise<HttpResponse<T>> {
    return this.request<T>('GET', url, undefined, headers);
  }

  async post<T = any>(url: string, data?: any, headers?: Record<string, string>): Promise<HttpResponse<T>> {
    return this.request<T>('POST', url, data, headers);
  }

  async put<T = any>(url: string, data?: any, headers?: Record<string, string>): Promise<HttpResponse<T>> {
    return this.request<T>('PUT', url, data, headers);
  }

  async delete<T = any>(url: string, headers?: Record<string, string>): Promise<HttpResponse<T>> {
    return this.request<T>('DELETE', url, undefined, headers);
  }

  private async request<T>(
    method: string,
    url: string,
    data?: any,
    headers?: Record<string, string>
  ): Promise<HttpResponse<T>> {
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), this.timeout);

    try {
      const response = await fetch(url, {
        method,
        headers: { ...this.headers, ...headers, 'Content-Type': 'application/json' },
        body: data ? JSON.stringify(data) : undefined,
        signal: controller.signal,
      });

      const responseData = await response.json();

      return {
        status: response.status,
        data: responseData,
        headers: Object.fromEntries(response.headers.entries()),
      };
    } finally {
      clearTimeout(timeoutId);
    }
  }
}
