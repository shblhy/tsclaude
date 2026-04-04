/**
 * 第3层：服务层 - API 客户端
 *
 * 核心职责：
 * - 带重试的 HTTP 客户端
 * - 请求/响应拦截器
 */

import Anthropic from '@anthropic-ai/sdk';
import type { MessageParam, Tool } from '@anthropic-ai/sdk/resources.js';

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

// ─── Anthropic 流式 API 客户端 ────────────────────────────────────────


export interface StreamChunk {
  type: 'text' | 'tool_use' | 'usage' | 'raw_content' | 'thinking' | 'thinking_delta';
  text?: string;
  id?: string;
  name?: string;
  input?: Record<string, unknown>;
  content?: import('@anthropic-ai/sdk/resources.js').ContentBlock[];
  usage?: {
    inputTokens: number;
    outputTokens: number;
    cacheReadTokens?: number;
    cacheCreationTokens?: number;
  };
}

export interface StreamParams {
  model: string;
  system: string;
  messages: MessageParam[];
  tools: Tool[];
  maxTokens: number;
  temperature?: number;
  topP?: number;
  thinking?: { type: 'enabled'; budget_tokens: number };
  onRetry?: (attempt: number, delay: number, error: any) => void;
}

export class APIClient {
  private client: Anthropic;

  constructor(apiKey: string, baseURL?: string) {
    this.client = new Anthropic({
      apiKey,
      ...(baseURL ? { baseURL } : {}),
    });
  }

  async *stream(params: StreamParams): AsyncGenerator<StreamChunk> {
    const { model, system, messages, tools, maxTokens, temperature, topP, thinking, onRetry } = params;

    const body: any = {
      model,
      system,
      messages,
      tools: tools.length > 0 ? tools : undefined,
      max_tokens: maxTokens,
      stream: true,
      ...(temperature !== undefined ? { temperature } : {}),
      ...(topP        !== undefined ? { top_p: topP } : {}),
      ...(thinking    !== undefined ? { thinking }    : {}),
    };

    const rawContent: any[] = [];

    let attempt = 0;
    const MAX_RETRIES = 3;

    while (true) {
      try {
        const stream = this.client.messages.stream(body);

        for await (const event of stream) {
          if (event.type === 'content_block_start') {
            const block = event.content_block;
            if (block.type === 'thinking') {
              yield { type: 'thinking' };
            }
          } else if (event.type === 'content_block_delta') {
            const delta = event.delta;
            if (delta.type === 'text_delta') {
              yield { type: 'text', text: delta.text };
            } else if ((delta as any).type === 'thinking_delta') {
              yield { type: 'thinking_delta', text: (delta as any).thinking };
            }
          }
        }

        const finalMsg = await stream.finalMessage();
        for (const block of finalMsg.content) {
          rawContent.push(block);
          if (block.type === 'tool_use') {
            yield {
              type: 'tool_use',
              id: block.id,
              name: block.name,
              input: block.input as Record<string, unknown>,
            };
          }
        }
        yield { type: 'raw_content', content: rawContent };
        yield {
          type: 'usage',
          usage: {
            inputTokens: finalMsg.usage.input_tokens,
            outputTokens: finalMsg.usage.output_tokens,
            cacheReadTokens: (finalMsg.usage as any).cache_read_input_tokens ?? 0,
            cacheCreationTokens: (finalMsg.usage as any).cache_creation_input_tokens ?? 0,
          },
        };
        return;

      } catch (err: any) {
        const retryable = !err.status || err.status >= 500 || err.status === 429;
        if (!retryable || attempt >= MAX_RETRIES) throw err;

        const delay = Math.min(1000 * Math.pow(2, attempt), 10000);
        onRetry?.(attempt + 1, delay, err);
        await new Promise(r => setTimeout(r, delay));
        attempt++;
      }
    }
  }
}
