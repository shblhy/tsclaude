/**
 * 第3层：业务逻辑层 - API 响应规范化器
 *
 * 对应 Claude Code V2.0 蓝图中的 LLMProvider 抽象层。
 * 将不同 LLM provider 的原始响应格式统一转换为内部 NormalizedResponse。
 *
 * 支持：
 * - Anthropic Messages API（claude-3.x / claude-3.7）
 * - OpenAI Chat Completions API（gpt-4o 等）
 */

/** 规范化工具调用 */
export interface NormalizedToolCall {
  id: string;
  name: string;
  input: Record<string, unknown>;
}

/** 统一响应格式 */
export interface NormalizedResponse {
  /** 来源 provider */
  provider: 'anthropic' | 'openai' | 'unknown';
  /** 消息 ID */
  id: string;
  /** 文本内容（可能为空字符串） */
  text: string;
  /** Extended thinking 内容（仅 Anthropic） */
  thinking: string;
  /** 工具调用列表 */
  toolCalls: NormalizedToolCall[];
  /** 停止原因 */
  stopReason: string;
  /** 输入 token 数 */
  inputTokens: number;
  /** 输出 token 数 */
  outputTokens: number;
  /** 原始模型 ID */
  model: string;
}

// ── Anthropic 原始响应类型 ─────────────────────────────────────────────────────

type AnthropicContentBlock =
  | { type: 'text'; text: string }
  | { type: 'thinking'; thinking: string }
  | { type: 'tool_use'; id: string; name: string; input: Record<string, unknown> }
  | { type: string; [k: string]: unknown };

export interface RawAnthropicResponse {
  id: string;
  type: 'message';
  role: 'assistant';
  content: AnthropicContentBlock[];
  model: string;
  stop_reason: string;
  usage: { input_tokens: number; output_tokens: number; cache_read_input_tokens?: number };
}

// ── OpenAI 原始响应类型 ──────────────────────────────────────────────────────

interface OpenAIToolCall {
  id: string;
  type: 'function';
  function: { name: string; arguments: string };
}

interface OpenAIMessage {
  role: string;
  content: string | null;
  tool_calls?: OpenAIToolCall[];
}

export interface RawOpenAIResponse {
  id: string;
  choices: Array<{ message: OpenAIMessage; finish_reason: string }>;
  model: string;
  usage: { prompt_tokens: number; completion_tokens: number; total_tokens: number };
}

// ── Normalizer ──────────────────────────────────────────────────────────────

export class ApiResponseNormalizer {
  /** 将 Anthropic Messages API 响应规范化 */
  fromAnthropic(raw: RawAnthropicResponse): NormalizedResponse {
    let text = '';
    let thinking = '';
    const toolCalls: NormalizedToolCall[] = [];

    for (const block of raw.content) {
      if (block.type === 'text') {
        text += (block as { type: 'text'; text: string }).text;
      } else if (block.type === 'thinking') {
        thinking += (block as { type: 'thinking'; thinking: string }).thinking;
      } else if (block.type === 'tool_use') {
        const b = block as { type: 'tool_use'; id: string; name: string; input: Record<string, unknown> };
        toolCalls.push({ id: b.id, name: b.name, input: b.input });
      }
    }

    return {
      provider: 'anthropic',
      id: raw.id,
      text,
      thinking,
      toolCalls,
      stopReason: raw.stop_reason,
      inputTokens: raw.usage.input_tokens,
      outputTokens: raw.usage.output_tokens,
      model: raw.model,
    };
  }

  /** 将 OpenAI Chat Completions API 响应规范化 */
  fromOpenAI(raw: RawOpenAIResponse): NormalizedResponse {
    const choice = raw.choices[0];
    const message = choice?.message;

    const text = typeof message?.content === 'string' ? message.content : '';
    const toolCalls: NormalizedToolCall[] = (message?.tool_calls ?? []).map(tc => ({
      id: tc.id,
      name: tc.function.name,
      input: this._parseJson(tc.function.arguments),
    }));

    return {
      provider: 'openai',
      id: raw.id,
      text,
      thinking: '',
      toolCalls,
      stopReason: choice?.finish_reason ?? 'unknown',
      inputTokens: raw.usage.prompt_tokens,
      outputTokens: raw.usage.completion_tokens,
      model: raw.model,
    };
  }

  private _parseJson(s: string): Record<string, unknown> {
    try { return JSON.parse(s); } catch { return {}; }
  }
}
