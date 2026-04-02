/**
 * 第3层：服务层 - API 客户端
 *
 * 核心职责：
 * - 带重试的 HTTP 客户端
 * - 请求/响应拦截器
 */

export interface ApiClientOptions {
  baseURL: string;
  timeout?: number;
  maxRetries?: number;
  headers?: Record<string, string>;
}

export interface RequestConfig {
  method: string;
  path: string;
  body?: any;
  headers?: Record<string, string>;
  params?: Record<string, any>;
}

export interface ApiResponse<T = any> {
  status: number;
  data: T;
  headers: Headers;
}

type RequestInterceptor = (config: RequestConfig) => RequestConfig;
type ResponseInterceptor = (response: ApiResponse) => ApiResponse;

export class ApiClient {
  private baseURL: string;
  private timeout: number;
  private maxRetries: number;
  private headers: Record<string, string>;
  private requestInterceptors: RequestInterceptor[] = [];
  private responseInterceptors: ResponseInterceptor[] = [];

  constructor(options: ApiClientOptions) {
    this.baseURL = options.baseURL;
    this.timeout = options.timeout ?? 30000;
    this.maxRetries = options.maxRetries ?? 3;
    this.headers = options.headers ?? {};
  }

  addRequestInterceptor(interceptor: RequestInterceptor): void {
    this.requestInterceptors.push(interceptor);
  }

  addResponseInterceptor(interceptor: ResponseInterceptor): void {
    this.responseInterceptors.push(interceptor);
  }

  async request<T = any>(config: RequestConfig): Promise<ApiResponse<T>> {
    let finalConfig = { ...config };
    for (const interceptor of this.requestInterceptors) {
      finalConfig = interceptor(finalConfig);
    }

    let lastError: any;
    for (let attempt = 0; attempt <= this.maxRetries; attempt++) {
      try {
        let response = await this.executeRequest<T>(finalConfig);

        for (const interceptor of this.responseInterceptors) {
          response = interceptor(response);
        }

        return response;
      } catch (error: any) {
        lastError = error;

        if (!this.shouldRetry(error, attempt)) {
          throw error;
        }

        await this.delay(attempt);
      }
    }

    throw lastError;
  }

  private async executeRequest<T>(config: RequestConfig): Promise<ApiResponse<T>> {
    const url = this.buildURL(config.path, config.params);
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), this.timeout);

    try {
      const response = await fetch(url, {
        method: config.method,
        headers: {
          ...this.headers,
          ...config.headers,
          ...(config.body ? { 'Content-Type': 'application/json' } : {}),
        },
        body: config.body ? JSON.stringify(config.body) : undefined,
        signal: controller.signal,
      });

      if (!response.ok) {
        const error: any = new Error(`HTTP ${response.status}`);
        error.status = response.status;
        throw error;
      }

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

  private shouldRetry(error: any, attempt: number): boolean {
    if (attempt >= this.maxRetries) return false;

    const status = error.status;
    if (status && status >= 400 && status < 500) return false;

    return true;
  }

  private async delay(attempt: number): Promise<void> {
    const delayMs = Math.min(500 * Math.pow(2, attempt), 5000);
    await new Promise(resolve => setTimeout(resolve, delayMs));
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
