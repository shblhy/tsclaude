/**
 * TDD 测试：SystemPromptAssembler
 *
 * 对应 Claude Code 的 fetchSystemPromptParts 机制：
 * 按优先级顺序合并多个系统提示词片段（base、user、project、memory），
 * 支持片段去重、分隔符连接、token 估算。
 */
import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { SystemPromptAssembler, type PromptPart } from './system_prompt_assembler.js';

describe('SystemPromptAssembler', () => {
  // ── basic assembly ───────────────────────────────────────────────────────────

  it('assembles single part into prompt string', () => {
    const asm = new SystemPromptAssembler();
    asm.addPart({ key: 'base', content: 'You are Claude.', priority: 0 });
    assert.equal(asm.build(), 'You are Claude.');
  });

  it('joins multiple parts with separator', () => {
    const asm = new SystemPromptAssembler({ separator: '\n\n' });
    asm.addPart({ key: 'base', content: 'Part A.', priority: 0 });
    asm.addPart({ key: 'user', content: 'Part B.', priority: 1 });
    const result = asm.build();
    assert.ok(result.includes('Part A.'));
    assert.ok(result.includes('Part B.'));
    assert.ok(result.includes('\n\n'));
  });

  it('orders parts by priority ascending', () => {
    const asm = new SystemPromptAssembler();
    asm.addPart({ key: 'project', content: 'Project rules.', priority: 2 });
    asm.addPart({ key: 'base', content: 'Base identity.', priority: 0 });
    asm.addPart({ key: 'user', content: 'User prefs.', priority: 1 });
    const result = asm.build();
    const basePos = result.indexOf('Base identity.');
    const userPos = result.indexOf('User prefs.');
    const projPos = result.indexOf('Project rules.');
    assert.ok(basePos < userPos && userPos < projPos);
  });

  // ── deduplication ────────────────────────────────────────────────────────────

  it('replaces existing part with same key', () => {
    const asm = new SystemPromptAssembler();
    asm.addPart({ key: 'base', content: 'Old base.', priority: 0 });
    asm.addPart({ key: 'base', content: 'New base.', priority: 0 });
    const result = asm.build();
    assert.ok(!result.includes('Old base.'));
    assert.ok(result.includes('New base.'));
  });

  // ── removePart ───────────────────────────────────────────────────────────────

  it('removePart excludes that section from build', () => {
    const asm = new SystemPromptAssembler();
    asm.addPart({ key: 'base', content: 'Base.', priority: 0 });
    asm.addPart({ key: 'extra', content: 'Extra.', priority: 1 });
    asm.removePart('extra');
    assert.ok(!asm.build().includes('Extra.'));
  });

  it('removePart is no-op for unknown key', () => {
    const asm = new SystemPromptAssembler();
    asm.addPart({ key: 'base', content: 'Base.', priority: 0 });
    assert.doesNotThrow(() => asm.removePart('nonexistent'));
  });

  // ── hasPart ──────────────────────────────────────────────────────────────────

  it('hasPart returns true for registered key', () => {
    const asm = new SystemPromptAssembler();
    asm.addPart({ key: 'memory', content: 'Memory.', priority: 3 });
    assert.equal(asm.hasPart('memory'), true);
  });

  it('hasPart returns false for unregistered key', () => {
    const asm = new SystemPromptAssembler();
    assert.equal(asm.hasPart('missing'), false);
  });

  // ── estimatedTokens ──────────────────────────────────────────────────────────

  it('estimatedTokens returns positive number for non-empty prompt', () => {
    const asm = new SystemPromptAssembler();
    asm.addPart({ key: 'base', content: 'You are Claude Code.', priority: 0 });
    assert.ok(asm.estimatedTokens() > 0);
  });

  it('estimatedTokens is 0 when no parts', () => {
    const asm = new SystemPromptAssembler();
    assert.equal(asm.estimatedTokens(), 0);
  });

  // ── clear ────────────────────────────────────────────────────────────────────

  it('clear removes all parts', () => {
    const asm = new SystemPromptAssembler();
    asm.addPart({ key: 'base', content: 'Base.', priority: 0 });
    asm.clear();
    assert.equal(asm.build(), '');
    assert.equal(asm.estimatedTokens(), 0);
  });
});
