/**
 * TDD 测试：ModelCapabilityRegistry
 * 管理不同 LLM 模型的能力声明（context window/tool_use/thinking/cache）
 */
import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import {
  ModelCapabilityRegistry,
  type ModelCapability,
} from './model_capability_registry.js';

describe('ModelCapabilityRegistry', () => {
  // ── register / get ──────────────────────────────────────────────────────────

  it('register: stores model capabilities', () => {
    const reg = new ModelCapabilityRegistry();
    reg.register({
      modelId: 'claude-3-5-sonnet-20241022',
      contextWindow: 200_000,
      maxOutputTokens: 8192,
      supportsToolUse: true,
      supportsExtendedThinking: false,
      supportsPromptCache: true,
      provider: 'anthropic',
    });
    const cap = reg.get('claude-3-5-sonnet-20241022');
    assert.ok(cap !== null);
    assert.equal(cap!.contextWindow, 200_000);
  });

  it('get: returns null for unknown model', () => {
    const reg = new ModelCapabilityRegistry();
    assert.equal(reg.get('unknown-model'), null);
  });

  // ── built-in models ─────────────────────────────────────────────────────────

  it('has built-in claude-3-5-sonnet capabilities', () => {
    const reg = ModelCapabilityRegistry.withDefaults();
    const cap = reg.get('claude-3-5-sonnet-20241022');
    assert.ok(cap !== null);
    assert.ok(cap!.supportsToolUse);
    assert.ok(cap!.supportsPromptCache);
    assert.equal(cap!.provider, 'anthropic');
  });

  it('has built-in claude-3-7-sonnet capabilities with extended thinking', () => {
    const reg = ModelCapabilityRegistry.withDefaults();
    const cap = reg.get('claude-3-7-sonnet-20250219');
    assert.ok(cap !== null);
    assert.ok(cap!.supportsExtendedThinking);
  });

  it('has built-in gpt-4o capabilities', () => {
    const reg = ModelCapabilityRegistry.withDefaults();
    const cap = reg.get('gpt-4o');
    assert.ok(cap !== null);
    assert.equal(cap!.provider, 'openai');
    assert.ok(!cap!.supportsExtendedThinking);
    assert.ok(!cap!.supportsPromptCache);
  });

  // ── listByProvider ──────────────────────────────────────────────────────────

  it('listByProvider: returns only models from that provider', () => {
    const reg = ModelCapabilityRegistry.withDefaults();
    const anthropic = reg.listByProvider('anthropic');
    assert.ok(anthropic.length > 0);
    assert.ok(anthropic.every(m => m.provider === 'anthropic'));
  });

  // ── supportsFeature ─────────────────────────────────────────────────────────

  it('supportsFeature: extended_thinking check', () => {
    const reg = ModelCapabilityRegistry.withDefaults();
    assert.ok(reg.supportsFeature('claude-3-7-sonnet-20250219', 'extended_thinking'));
    assert.ok(!reg.supportsFeature('claude-3-5-sonnet-20241022', 'extended_thinking'));
  });

  it('supportsFeature: tool_use check', () => {
    const reg = ModelCapabilityRegistry.withDefaults();
    assert.ok(reg.supportsFeature('claude-3-5-sonnet-20241022', 'tool_use'));
  });

  it('supportsFeature: prompt_cache check', () => {
    const reg = ModelCapabilityRegistry.withDefaults();
    assert.ok(reg.supportsFeature('claude-3-5-sonnet-20241022', 'prompt_cache'));
    assert.ok(!reg.supportsFeature('gpt-4o', 'prompt_cache'));
  });

  it('supportsFeature: returns false for unknown model', () => {
    const reg = ModelCapabilityRegistry.withDefaults();
    assert.ok(!reg.supportsFeature('ghost-model', 'tool_use'));
  });

  // ── resolve alias ───────────────────────────────────────────────────────────

  it('resolve: returns capability for known alias like claude-sonnet', () => {
    const reg = ModelCapabilityRegistry.withDefaults();
    const cap = reg.resolve('claude-sonnet-4-5');
    assert.ok(cap !== null);
  });
});
