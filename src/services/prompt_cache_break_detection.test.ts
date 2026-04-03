/**
 * TDD: PromptCacheBreakDetection - Prompt Cache 断点检测
 *
 * 对应 Claude Code 的 promptCacheBreakDetection.ts
 * 通过比对前后两轮 cache_read_input_tokens 检测缓存中断，诊断原因
 */
import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import {
  PromptCacheBreakDetector,
  type PromptSnapshot,
} from './prompt_cache_break_detection.js';

const makeSnap = (overrides: Partial<PromptSnapshot> = {}): PromptSnapshot => ({
  model: 'claude-3-5-sonnet-20241022',
  systemPrompt: 'You are a helpful assistant.',
  toolNames: ['Bash', 'Read', 'Write'],
  source: 'repl_main_thread',
  ...overrides,
});

describe('PromptCacheBreakDetector', () => {
  it('首轮 recordSnapshot 后 checkCacheBreak 返回 null（无历史）', () => {
    const detector = new PromptCacheBreakDetector();
    detector.recordSnapshot(makeSnap());
    const result = detector.checkCacheBreak('repl_main_thread', 5000, 5000);
    assert.strictEqual(result, null);
  });

  it('连续两轮相同 prompt，cache_read 稳定时不报断点', () => {
    const detector = new PromptCacheBreakDetector();
    const snap = makeSnap();
    detector.recordSnapshot(snap);
    detector.checkCacheBreak('repl_main_thread', 5000, 5000); // 第1轮

    detector.recordSnapshot(snap);
    const result = detector.checkCacheBreak('repl_main_thread', 5000, 0); // 第2轮，命中
    assert.strictEqual(result, null);
  });

  it('cache_read 大幅下降时报告断点', () => {
    const detector = new PromptCacheBreakDetector();
    const snap = makeSnap();
    detector.recordSnapshot(snap);
    detector.checkCacheBreak('repl_main_thread', 10000, 10000); // 第1轮建立基准

    detector.recordSnapshot(snap);
    const result = detector.checkCacheBreak('repl_main_thread', 100, 10000); // 第2轮急剧下降
    assert.notStrictEqual(result, null);
    assert.ok(result!.tokenDrop > 0);
  });

  it('系统提示变更后断点 reason 包含相关描述', () => {
    const detector = new PromptCacheBreakDetector();
    detector.recordSnapshot(makeSnap({ systemPrompt: 'v1 prompt' }));
    detector.checkCacheBreak('repl_main_thread', 10000, 10000);

    // 系统提示变更
    detector.recordSnapshot(makeSnap({ systemPrompt: 'v2 prompt changed completely' }));
    const result = detector.checkCacheBreak('repl_main_thread', 100, 10000);
    assert.notStrictEqual(result, null);
    assert.ok(result!.reason.includes('系统提示'), `reason 应包含系统提示: ${result!.reason}`);
  });

  it('模型切换后断点 reason 包含模型信息', () => {
    const detector = new PromptCacheBreakDetector();
    detector.recordSnapshot(makeSnap({ model: 'claude-3-opus-20240229' }));
    detector.checkCacheBreak('repl_main_thread', 10000, 10000);

    detector.recordSnapshot(makeSnap({ model: 'claude-3-5-sonnet-20241022' }));
    const result = detector.checkCacheBreak('repl_main_thread', 100, 10000);
    assert.notStrictEqual(result, null);
    assert.ok(result!.reason.includes('模型切换'), `reason 应包含模型切换: ${result!.reason}`);
  });

  it('notifyCompaction 后下一轮不报断点', () => {
    const detector = new PromptCacheBreakDetector();
    const snap = makeSnap();
    detector.recordSnapshot(snap);
    detector.checkCacheBreak('repl_main_thread', 10000, 10000);

    detector.notifyCompaction('repl_main_thread');
    detector.recordSnapshot(snap);
    const result = detector.checkCacheBreak('repl_main_thread', 100, 10000); // compaction 后下降是预期
    assert.strictEqual(result, null);
  });

  it('resetAll 清空所有跟踪状态', () => {
    const detector = new PromptCacheBreakDetector();
    detector.recordSnapshot(makeSnap());
    detector.checkCacheBreak('repl_main_thread', 10000, 10000);
    detector.resetAll();
    assert.strictEqual(detector.trackedSourceCount, 0);
  });

  it('不同 source 互相隔离', () => {
    const detector = new PromptCacheBreakDetector();
    detector.recordSnapshot(makeSnap({ source: 'agent:foo' }));
    detector.checkCacheBreak('agent:foo', 10000, 10000);

    // 对另一个 source 首轮调用不报断点
    detector.recordSnapshot(makeSnap({ source: 'agent:bar' }));
    const result = detector.checkCacheBreak('agent:bar', 100, 0);
    assert.strictEqual(result, null);
  });

  it('cleanup 删除指定 source 的状态', () => {
    const detector = new PromptCacheBreakDetector();
    detector.recordSnapshot(makeSnap());
    assert.strictEqual(detector.trackedSourceCount, 1);
    detector.cleanup('repl_main_thread');
    assert.strictEqual(detector.trackedSourceCount, 0);
  });
});
