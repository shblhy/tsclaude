/**
 * TDD: SessionCheckpointManager - 会话检查点管理器
 *
 * 测试覆盖：
 * 1. 创建检查点保存当前状态
 * 2. 列出所有检查点
 * 3. 恢复到指定检查点
 * 4. 删除检查点
 * 5. 检查点不超过最大数量限制
 * 6. 获取最新检查点
 * 7. 检查点带时间戳
 * 8. 检查点带描述标签
 * 9. 清除所有检查点
 * 10. 检查点不存在时恢复返回null
 */
import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { SessionCheckpointManager } from './session_checkpoint_manager.js';

describe('SessionCheckpointManager', () => {
  it('creates a checkpoint with given state', () => {
    const mgr = new SessionCheckpointManager();
    const id = mgr.save({ messages: ['hello'], context: 'test' }, 'initial');
    assert.ok(id.length > 0);
  });

  it('lists all checkpoints', () => {
    const mgr = new SessionCheckpointManager();
    mgr.save({ step: 1 }, 'step1');
    mgr.save({ step: 2 }, 'step2');
    assert.equal(mgr.list().length, 2);
  });

  it('restores state from checkpoint id', () => {
    const mgr = new SessionCheckpointManager();
    const state = { data: 'important', count: 42 };
    const id = mgr.save(state, 'snapshot');
    const restored = mgr.restore(id);
    assert.deepEqual(restored, state);
  });

  it('deletes a checkpoint by id', () => {
    const mgr = new SessionCheckpointManager();
    const id = mgr.save({ x: 1 }, 'temp');
    mgr.delete(id);
    assert.equal(mgr.list().length, 0);
  });

  it('respects max checkpoint limit by evicting oldest', () => {
    const mgr = new SessionCheckpointManager({ maxCheckpoints: 3 });
    mgr.save({ n: 1 }, 'a');
    mgr.save({ n: 2 }, 'b');
    mgr.save({ n: 3 }, 'c');
    mgr.save({ n: 4 }, 'd');
    assert.equal(mgr.list().length, 3);
  });

  it('returns latest checkpoint', () => {
    const mgr = new SessionCheckpointManager();
    mgr.save({ v: 1 }, 'first');
    mgr.save({ v: 2 }, 'second');
    const latest = mgr.latest();
    assert.equal(latest?.state.v, 2);
  });

  it('includes timestamp on each checkpoint', () => {
    const mgr = new SessionCheckpointManager();
    const before = Date.now();
    const id = mgr.save({ data: 'x' }, 'ts-test');
    const after = Date.now();
    const cp = mgr.get(id);
    assert.ok(cp!.timestamp >= before && cp!.timestamp <= after);
  });

  it('stores label/description with checkpoint', () => {
    const mgr = new SessionCheckpointManager();
    const id = mgr.save({ data: 'y' }, 'my-label');
    assert.equal(mgr.get(id)?.label, 'my-label');
  });

  it('clears all checkpoints', () => {
    const mgr = new SessionCheckpointManager();
    mgr.save({}, 'a');
    mgr.save({}, 'b');
    mgr.clear();
    assert.equal(mgr.list().length, 0);
  });

  it('returns null when restoring non-existent checkpoint', () => {
    const mgr = new SessionCheckpointManager();
    assert.equal(mgr.restore('nonexistent-id'), null);
  });
});
