/**
 * TDD: ConversationBranchManager
 *
 * 对应 Claude Code 的会话分支/fork 管理
 * 支持从任意消息位置创建分支，管理多分支对话
 */

import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import {
  ConversationBranchManager,
  BranchInfo,
} from './conversation_branch_manager.js';

describe('ConversationBranchManager', () => {
  const makeMessages = (n: number) =>
    Array.from({ length: n }, (_, i) => ({
      role: i % 2 === 0 ? 'user' : 'assistant',
      content: `message ${i}`,
    }));

  it('starts with main branch only', () => {
    const mgr = new ConversationBranchManager();
    assert.equal(mgr.branchCount, 1);
    assert.equal(mgr.currentBranchId, 'main');
  });

  it('createBranch returns new branch id', () => {
    const mgr = new ConversationBranchManager();
    const messages = makeMessages(4);
    const branchId = mgr.createBranch(messages, 2);
    assert.ok(typeof branchId === 'string');
    assert.notEqual(branchId, 'main');
  });

  it('createBranch increments branchCount', () => {
    const mgr = new ConversationBranchManager();
    mgr.createBranch(makeMessages(4), 2);
    assert.equal(mgr.branchCount, 2);
  });

  it('getBranch returns branch info', () => {
    const mgr = new ConversationBranchManager();
    const messages = makeMessages(6);
    const id = mgr.createBranch(messages, 3);
    const branch = mgr.getBranch(id);
    assert.ok(branch);
    assert.equal(branch?.forkPoint, 3);
    assert.equal(branch?.messages.length, 3);
  });

  it('getBranch copies messages up to forkPoint', () => {
    const mgr = new ConversationBranchManager();
    const messages = [
      { role: 'user', content: 'msg0' },
      { role: 'assistant', content: 'msg1' },
      { role: 'user', content: 'msg2' },
      { role: 'assistant', content: 'msg3' },
    ];
    const id = mgr.createBranch(messages, 2);
    const branch = mgr.getBranch(id)!;
    assert.equal(branch.messages.length, 2);
    assert.equal(branch.messages[0].content, 'msg0');
    assert.equal(branch.messages[1].content, 'msg1');
  });

  it('switchTo changes currentBranchId', () => {
    const mgr = new ConversationBranchManager();
    const id = mgr.createBranch(makeMessages(4), 2);
    mgr.switchTo(id);
    assert.equal(mgr.currentBranchId, id);
  });

  it('switchTo returns false for unknown branch', () => {
    const mgr = new ConversationBranchManager();
    assert.equal(mgr.switchTo('nonexistent'), false);
  });

  it('switchTo returns true for valid branch', () => {
    const mgr = new ConversationBranchManager();
    const id = mgr.createBranch(makeMessages(4), 2);
    assert.equal(mgr.switchTo(id), true);
  });

  it('deleteBranch removes branch', () => {
    const mgr = new ConversationBranchManager();
    const id = mgr.createBranch(makeMessages(4), 2);
    mgr.deleteBranch(id);
    assert.equal(mgr.branchCount, 1);
    assert.equal(mgr.getBranch(id), null);
  });

  it('cannot delete main branch', () => {
    const mgr = new ConversationBranchManager();
    assert.throws(() => mgr.deleteBranch('main'));
  });

  it('appendToBranch adds message to branch', () => {
    const mgr = new ConversationBranchManager();
    const id = mgr.createBranch(makeMessages(2), 1);
    mgr.appendToBranch(id, { role: 'user', content: 'new msg' });
    const branch = mgr.getBranch(id)!;
    assert.equal(branch.messages.length, 2);
  });

  it('branchIds returns all branch ids', () => {
    const mgr = new ConversationBranchManager();
    const id1 = mgr.createBranch(makeMessages(4), 2);
    const id2 = mgr.createBranch(makeMessages(4), 2);
    const ids = mgr.branchIds;
    assert.ok(ids.includes('main'));
    assert.ok(ids.includes(id1));
    assert.ok(ids.includes(id2));
  });

  it('getBranch returns null for unknown id', () => {
    const mgr = new ConversationBranchManager();
    assert.equal(mgr.getBranch('nope'), null);
  });
});
