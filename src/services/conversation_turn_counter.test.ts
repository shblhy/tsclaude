/**
 * TDD: ConversationTurnCounter
 *
 * 对应 Claude Code 的对话轮次跟踪逻辑
 * 跟踪 user/assistant 交替轮数，统计多轮对话状态
 */

import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import {
  ConversationTurnCounter,
  TurnEntry,
} from './conversation_turn_counter.js';

describe('ConversationTurnCounter', () => {
  it('starts with zero turns', () => {
    const c = new ConversationTurnCounter();
    assert.equal(c.turnCount, 0);
  });

  it('increments turn count on addTurn', () => {
    const c = new ConversationTurnCounter();
    c.addTurn('user');
    assert.equal(c.turnCount, 1);
    c.addTurn('assistant');
    assert.equal(c.turnCount, 2);
  });

  it('returns last role', () => {
    const c = new ConversationTurnCounter();
    c.addTurn('user');
    assert.equal(c.lastRole, 'user');
    c.addTurn('assistant');
    assert.equal(c.lastRole, 'assistant');
  });

  it('returns null lastRole when empty', () => {
    const c = new ConversationTurnCounter();
    assert.equal(c.lastRole, null);
  });

  it('isAlternating true for proper user/assistant pattern', () => {
    const c = new ConversationTurnCounter();
    c.addTurn('user');
    c.addTurn('assistant');
    c.addTurn('user');
    assert.equal(c.isAlternating, true);
  });

  it('isAlternating false for consecutive same roles', () => {
    const c = new ConversationTurnCounter();
    c.addTurn('user');
    c.addTurn('user');
    assert.equal(c.isAlternating, false);
  });

  it('isAlternating true for single turn', () => {
    const c = new ConversationTurnCounter();
    c.addTurn('user');
    assert.equal(c.isAlternating, true);
  });

  it('userTurns counts only user turns', () => {
    const c = new ConversationTurnCounter();
    c.addTurn('user');
    c.addTurn('assistant');
    c.addTurn('user');
    assert.equal(c.userTurns, 2);
    assert.equal(c.assistantTurns, 1);
  });

  it('currentTurnNumber is 1-indexed', () => {
    const c = new ConversationTurnCounter();
    assert.equal(c.currentTurnNumber, 0);
    c.addTurn('user');
    assert.equal(c.currentTurnNumber, 1);
  });

  it('reset clears all state', () => {
    const c = new ConversationTurnCounter();
    c.addTurn('user');
    c.addTurn('assistant');
    c.reset();
    assert.equal(c.turnCount, 0);
    assert.equal(c.lastRole, null);
  });

  it('entries returns turn history with timestamps', () => {
    const c = new ConversationTurnCounter();
    c.addTurn('user');
    const entries: TurnEntry[] = c.entries;
    assert.equal(entries.length, 1);
    assert.equal(entries[0].role, 'user');
    assert.ok(entries[0].timestamp > 0);
    assert.equal(entries[0].turnNumber, 1);
  });

  it('addTurn accepts optional metadata', () => {
    const c = new ConversationTurnCounter();
    c.addTurn('user', { hasToolUse: true });
    const entry = c.entries[0];
    assert.equal(entry.metadata?.hasToolUse, true);
  });

  it('toolUseTurns counts turns with tool use metadata', () => {
    const c = new ConversationTurnCounter();
    c.addTurn('user');
    c.addTurn('assistant', { hasToolUse: true });
    c.addTurn('user');
    c.addTurn('assistant', { hasToolUse: false });
    assert.equal(c.toolUseTurns, 1);
  });
});
