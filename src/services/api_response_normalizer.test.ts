/**
 * TDD 测试：ApiResponseNormalizer
 * 将不同 provider 的 API 响应格式统一化
 */
import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import {
  ApiResponseNormalizer,
  type NormalizedResponse,
  type RawAnthropicResponse,
  type RawOpenAIResponse,
} from './api_response_normalizer.js';

describe('ApiResponseNormalizer', () => {
  const norm = new ApiResponseNormalizer();

  // ── fromAnthropic ────────────────────────────────────────────────────────────

  it('fromAnthropic: extracts text content', () => {
    const raw: RawAnthropicResponse = {
      id: 'msg_001',
      type: 'message',
      role: 'assistant',
      content: [{ type: 'text', text: 'Hello world' }],
      model: 'claude-3-5-sonnet-20241022',
      stop_reason: 'end_turn',
      usage: { input_tokens: 10, output_tokens: 5 },
    };
    const result = norm.fromAnthropic(raw);
    assert.equal(result.text, 'Hello world');
    assert.equal(result.stopReason, 'end_turn');
    assert.equal(result.inputTokens, 10);
    assert.equal(result.outputTokens, 5);
  });

  it('fromAnthropic: extracts tool_use blocks', () => {
    const raw: RawAnthropicResponse = {
      id: 'msg_002',
      type: 'message',
      role: 'assistant',
      content: [
        { type: 'tool_use', id: 'tu001', name: 'Bash', input: { command: 'ls' } },
      ],
      model: 'claude-3-5-sonnet-20241022',
      stop_reason: 'tool_use',
      usage: { input_tokens: 20, output_tokens: 8 },
    };
    const result = norm.fromAnthropic(raw);
    assert.equal(result.toolCalls.length, 1);
    assert.equal(result.toolCalls[0].name, 'Bash');
    assert.equal(result.toolCalls[0].id, 'tu001');
    assert.deepEqual(result.toolCalls[0].input, { command: 'ls' });
  });

  it('fromAnthropic: extracts thinking blocks', () => {
    const raw: RawAnthropicResponse = {
      id: 'msg_003',
      type: 'message',
      role: 'assistant',
      content: [
        { type: 'thinking', thinking: 'Let me think...' },
        { type: 'text', text: 'Answer' },
      ],
      model: 'claude-3-7-sonnet-20250219',
      stop_reason: 'end_turn',
      usage: { input_tokens: 15, output_tokens: 12 },
    };
    const result = norm.fromAnthropic(raw);
    assert.equal(result.thinking, 'Let me think...');
    assert.equal(result.text, 'Answer');
  });

  it('fromAnthropic: sets provider to anthropic', () => {
    const raw: RawAnthropicResponse = {
      id: 'msg_004', type: 'message', role: 'assistant',
      content: [{ type: 'text', text: 'hi' }],
      model: 'claude-3-5-sonnet-20241022', stop_reason: 'end_turn',
      usage: { input_tokens: 5, output_tokens: 2 },
    };
    assert.equal(norm.fromAnthropic(raw).provider, 'anthropic');
  });

  // ── fromOpenAI ──────────────────────────────────────────────────────────────

  it('fromOpenAI: extracts text content', () => {
    const raw: RawOpenAIResponse = {
      id: 'chatcmpl-001',
      choices: [{ message: { role: 'assistant', content: 'Hello' }, finish_reason: 'stop' }],
      model: 'gpt-4o',
      usage: { prompt_tokens: 10, completion_tokens: 5, total_tokens: 15 },
    };
    const result = norm.fromOpenAI(raw);
    assert.equal(result.text, 'Hello');
    assert.equal(result.stopReason, 'stop');
    assert.equal(result.inputTokens, 10);
    assert.equal(result.outputTokens, 5);
  });

  it('fromOpenAI: maps tool_calls to toolCalls', () => {
    const raw: RawOpenAIResponse = {
      id: 'chatcmpl-002',
      choices: [{
        message: {
          role: 'assistant', content: null,
          tool_calls: [{ id: 'tc1', type: 'function', function: { name: 'Bash', arguments: '{"command":"ls"}' } }],
        },
        finish_reason: 'tool_calls',
      }],
      model: 'gpt-4o',
      usage: { prompt_tokens: 20, completion_tokens: 10, total_tokens: 30 },
    };
    const result = norm.fromOpenAI(raw);
    assert.equal(result.toolCalls.length, 1);
    assert.equal(result.toolCalls[0].name, 'Bash');
    assert.deepEqual(result.toolCalls[0].input, { command: 'ls' });
  });

  it('fromOpenAI: sets provider to openai', () => {
    const raw: RawOpenAIResponse = {
      id: 'chatcmpl-003',
      choices: [{ message: { role: 'assistant', content: 'ok' }, finish_reason: 'stop' }],
      model: 'gpt-4o',
      usage: { prompt_tokens: 5, completion_tokens: 2, total_tokens: 7 },
    };
    assert.equal(norm.fromOpenAI(raw).provider, 'openai');
  });
});
