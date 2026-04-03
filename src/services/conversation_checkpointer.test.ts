/**
 * TDD 测试：ConversationCheckpointer
 * 支持会话恢复的对话快照保存与加载
 */
import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import {
  ConversationCheckpointer,
  type CheckpointData,
} from './conversation_checkpointer.js';

describe('ConversationCheckpointer', () => {
  // ── save / load ──────────────────────────────────────────────────────────────

  it('save: stores checkpoint and returns id', () => {
    const cp = new ConversationCheckpointer();
    const id = cp.save({
      messages: [{ role: 'user', content: 'hello' }],
      metadata: { model: 'claude-3-5-sonnet', turnCount: 1 },
    });
    assert.ok(typeof id === 'string');
    assert.ok(id.length > 0);
  });

  it('load: retrieves saved checkpoint by id', () => {
    const cp = new ConversationCheckpointer();
    const id = cp.save({
      messages: [{ role: 'user', content: 'hello' }],
      metadata: { model: 'claude-3-5-sonnet', turnCount: 1 },
    });
    const loaded = cp.load(id);
    assert.ok(loaded !== null);
    assert.equal(loaded!.messages[0].content, 'hello');
  });

  it('load: returns null for unknown id', () => {
    const cp = new ConversationCheckpointer();
    assert.equal(cp.load('nonexistent-id'), null);
  });

  it('load: checkpoint includes savedAt timestamp', () => {
    const cp = new ConversationCheckpointer();
    const id = cp.save({
      messages: [],
      metadata: { model: 'claude-3-5-sonnet', turnCount: 0 },
    });
    const loaded = cp.load(id);
    assert.ok(typeof loaded!.savedAt === 'number');
    assert.ok(loaded!.savedAt <= Date.now());
  });

  // ── list ─────────────────────────────────────────────────────────────────────

  it('list: returns all checkpoint ids in order', () => {
    const cp = new ConversationCheckpointer();
    const id1 = cp.save({ messages: [], metadata: { model: 'm', turnCount: 0 } });
    const id2 = cp.save({ messages: [], metadata: { model: 'm', turnCount: 1 } });
    const ids = cp.list();
    assert.ok(ids.includes(id1));
    assert.ok(ids.includes(id2));
  });

  it('list: empty when no checkpoints', () => {
    const cp = new ConversationCheckpointer();
    assert.deepEqual(cp.list(), []);
  });

  // ── latest ──────────────────────────────────────────────────────────────────

  it('latest: returns most recently saved checkpoint', () => {
    const cp = new ConversationCheckpointer();
    cp.save({ messages: [{ role: 'user', content: 'first' }], metadata: { model: 'm', turnCount: 1 } });
    cp.save({ messages: [{ role: 'user', content: 'second' }], metadata: { model: 'm', turnCount: 2 } });
    const latest = cp.latest();
    assert.equal(latest!.messages[0].content, 'second');
  });

  it('latest: returns null when empty', () => {
    const cp = new ConversationCheckpointer();
    assert.equal(cp.latest(), null);
  });

  // ── delete ──────────────────────────────────────────────────────────────────

  it('delete: removes checkpoint', () => {
    const cp = new ConversationCheckpointer();
    const id = cp.save({ messages: [], metadata: { model: 'm', turnCount: 0 } });
    cp.delete(id);
    assert.equal(cp.load(id), null);
  });

  it('delete: no-op for unknown id', () => {
    const cp = new ConversationCheckpointer();
    assert.doesNotThrow(() => cp.delete('ghost'));
  });

  // ── maxCheckpoints eviction ──────────────────────────────────────────────────

  it('maxCheckpoints: evicts oldest when limit exceeded', () => {
    const cp = new ConversationCheckpointer({ maxCheckpoints: 3 });
    const ids = [];
    for (let i = 0; i < 4; i++) {
      ids.push(cp.save({ messages: [], metadata: { model: 'm', turnCount: i } }));
    }
    // First one should be evicted
    assert.equal(cp.load(ids[0]), null);
    assert.ok(cp.load(ids[1]) !== null);
    assert.equal(cp.list().length, 3);
  });
});
