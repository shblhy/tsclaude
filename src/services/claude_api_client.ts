/**
 * 第3层：服务层 - Claude API 客户端
 *
 * 核心职责：
 * - 封装 Claude API 调用
 * - 流式响应处理
 * - 请求参数构建
 */

export interface ClaudeApiClientOptions {
  apiKey: string;
  baseURL?: string;
  timeout?: number;
}

export interface MessageRequest {
  model: string;
  messages: Array<{ role: string; content: string }>;
  system?: string;
  tools?: Array<{
    name: string;
    description: string;
    input_schema: any;
  }>;
  maxTokens: number;
  temperature?: number;
}

export interface StreamEvent {
  type: string;
  data?: any;
}

export class ClaudeApiClient {
  private apiKey: string;
  private baseURL: string;
  private timeout: number;

  constructor(options: ClaudeApiClientOptions) {
    this.apiKey = options.apiKey;
    this.baseURL = options.baseURL ?? 'https://api.anthropic.com';
    this.timeout = options.timeout ?? 30000;
  }

  sendMessage(request: MessageRequest): AsyncGenerator<StreamEvent> {
    return this.streamRequest(request);
  }

  private async *streamRequest(request: MessageRequest): AsyncGenerator<StreamEvent> {
    const url = `${this.baseURL}/v1/messages`;
    const body = {
      model: request.model,
      messages: request.messages,
      max_tokens: request.maxTokens,
      stream: true,
      ...(request.system && { system: request.system }),
      ...(request.tools && { tools: request.tools }),
      ...(request.temperature !== undefined && { temperature: request.temperature }),
    };

    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), this.timeout);

    try {
      const response = await fetch(url, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'x-api-key': this.apiKey,
          'anthropic-version': '2023-06-01',
        },
        body: JSON.stringify(body),
        signal: controller.signal,
      });

      if (!response.ok) {
        throw new Error(`API error: ${response.status}`);
      }

      yield { type: 'stream_start' };
    } finally {
      clearTimeout(timer);
    }
  }
}
