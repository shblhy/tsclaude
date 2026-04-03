/**
 * Tests for ConversationTurnCounter
 */
import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { ConversationTurnCounter } from './conversation_turn_counter.js';

describe('ConversationTurnCounter', () => {
  describe('initial state', () => {
    it('starts at zero', () => {
      const c = new ConversationTurnCounter();
      assert.equal(c.getTurn(), 0);
    });
    it('isFirst returns true at turn 0', () => {
      const c = new ConversationTurnCounter();
      assert.equal(c.isFirst(), true);
    });
  });

  describe('increment', () => {
    it('increases turn by 1', () => {
      const c = new ConversationTurnCounter();
      c.increment();
      assert.equal(c.getTurn(), 1);
    });
    it('accumulates multiple increments', () => {
      const c = new ConversationTurnCounter();
      c.increment();
      c.increment();
      c.increment();
      assert.equal(c.getTurn(), 3);
    });
    it('isFirst returns false after increment', () => {
      const c = new ConversationTurnCounter();
      c.increment();
      assert.equal(c.isFirst(), false);
    });
  });

  describe('isEven/isOdd', () => {
    it('isEven true at turn 0', () => {
      const c = new ConversationTurnCounter();
      assert.equal(c.isEven(), true);
    });
    it('isOdd true at turn 1', () => {
      const c = new ConversationTurnCounter();
      c.increment();
      assert.equal(c.isOdd(), true);
    });
    it('isEven true at turn 2', () => {
      const c = new ConversationTurnCounter();
      c.increment();
      c.increment();
      assert.equal(c.isEven(), true);
    });
  });

  describe('reset', () => {
    it('resets to zero', () => {
      const c = new ConversationTurnCounter();
      c.increment();
      c.increment();
      c.reset();
      assert.equal(c.getTurn(), 0);
    });
    it('isFirst true after reset', () => {
      const c = new ConversationTurnCounter();
      c.increment();
      c.reset();
      assert.equal(c.isFirst(), true);
    });
  });

  describe('hasReachedLimit', () => {
    it('false when no limit set', () => {
      const c = new ConversationTurnCounter();
      c.increment();
      assert.equal(c.hasReachedLimit(), false);
    });
    it('false when under limit', () => {
      const c = new ConversationTurnCounter(5);
      c.increment();
      assert.equal(c.hasReachedLimit(), false);
    });
    it('true when at limit', () => {
      const c = new ConversationTurnCounter(2);
      c.increment();
      c.increment();
      assert.equal(c.hasReachedLimit(), true);
    });
  });
});
