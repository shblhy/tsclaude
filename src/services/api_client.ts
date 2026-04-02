/**
 * 第3层：业务逻辑层 - API 客户端
 *
 * 对应 Claude Code 的 services/api/claude.ts
 * 封装 Anthropic SDK，提供流式调用接口
 */
import Anthropic from '@anthropic-ai/sdk';
import type { MessageParam } from '@anthropic-ai/sdk/resources.js';
import { addCacheBreakpoints } from './cache_breakpoints.js';

export interface StreamChunk {
  type: 'text' | 'tool_use' | 'raw_content' | 'usage' | 'thinking' | 'thinking_delta';
  text?: string;
  id?: string;
  name?: string;
  input?: Record<string, unknown>;
  content?: Anthropic.ContentBlock[];
  usage?: { inputTokens: number; outputTokens: number; cacheReadTokens?: number; cacheCreationTokens?: number };
}

export interface StreamParams {
  model:    string;
  system:   string;
  messages: MessageParam[];
  tools:    Array<{ name: string; description: string; input_schema: object }>;
  maxTokens?: number;
  temperature?: number;
  topP?: number;
  thinking?: { type: 'enabled'; budget_tokens: number };
  onRetry?: (attempt: number, delay: number, error: any) => void;
}

export class APIClient {
  private client: Anthropic;

  constructor(apiKey: string, baseUrl?: string) {
    this.client = new Anthropic({
      apiKey,
      ...(baseUrl ? { baseURL: baseUrl } : {}),
    });
  }

  /** 流式调用，逐 chunk yield（对应 messages.create({stream:true}) + SSE 解析） */
  async *stream(params: StreamParams): AsyncGenerator<StreamChunk> {
    const maxRetries = 3;

    for (let attempt = 0; attempt <= maxRetries; attempt++) {
      try {
        yield* this.doStream(params);
        return;
      } catch (e: any) {
        const status = e.status || e.statusCode;
        const isRetryable = status === 429 || status === 529 ||
          e.code === 'ECONNRESET' || e.code === 'ECONNREFUSED' || e.code === 'ETIMEDOUT';
        if (!isRetryable || attempt === maxRetries) throw e;
        const delay = Math.min(1000 * Math.pow(2, attempt), 8000);
        params.onRetry?.(attempt + 1, delay, e);
        await new Promise(r => setTimeout(r, delay));
      }
    }
  }

  private async *doStream(params: StreamParams): AsyncGenerator<StreamChunk> {
    // 系统提示使用 prompt caching（cache_control: ephemeral）
    const systemBlocks = [
      {
        type: 'text' as const,
        text: params.system,
        cache_control: { type: 'ephemeral' as const },
      },
    ];

    const stream = this.client.messages.stream({
      model:      params.model,
      max_tokens: params.maxTokens ?? 8096,
      system:     systemBlocks,
      messages:   addCacheBreakpoints(params.messages),
      tools:      params.tools.length ? (params.tools as Anthropic.Tool[]) : undefined,
      ...(params.temperature !== undefined ? { temperature: params.temperature } : {}),
      ...(params.topP !== undefined ? { top_p: params.topP } : {}),
      ...(params.thinking ? { thinking: params.thinking } : {}),
    });

    // 实时 yield 文本 delta（流式渲染）
    for await (const event of stream) {
      if (
        event.type === 'content_block_delta' &&
        event.delta.type === 'text_delta'
      ) {
        yield { type: 'text', text: event.delta.text };
      }
      // 扩展思考：thinking block 开始
      if (event.type === 'content_block_start' && (event.content_block as any).type === 'thinking') {
        yield { type: 'thinking', text: '' };
      }
      // 扩展思考：thinking delta
      if (event.type === 'content_block_delta' && (event.delta as any).type === 'thinking_delta') {
        yield { type: 'thinking_delta', text: (event.delta as any).thinking };
      }
    }

    // 最终消息：含完整工具调用信息和 token 用量
    const final = await stream.finalMessage();
    yield { type: 'raw_content', content: final.content };

    if (final.usage) {
      yield {
        type: 'usage',
        usage: {
          inputTokens:  final.usage.input_tokens,
          outputTokens: final.usage.output_tokens,
          cacheReadTokens: (final.usage as any).cache_read_input_tokens ?? 0,
          cacheCreationTokens: (final.usage as any).cache_creation_input_tokens ?? 0,
        },
      };
    }

    for (const block of final.content) {
      if (block.type === 'tool_use') {
        yield {
          type:  'tool_use',
          id:    block.id,
          name:  block.name,
          input: block.input as Record<string, unknown>,
        };
      }
    }
  }
}
