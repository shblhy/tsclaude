/**
 * Tests for MessageRoleFilter
 */
import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { MessageRoleFilter } from './message_role_filter.js';

describe('MessageRoleFilter', () => {
  const messages = [
    { role: 'user', content: 'hello' },
    { role: 'assistant', content: 'hi there' },
    { role: 'user', content: 'how are you' },
    { role: 'system', content: 'be helpful' },
    { role: 'assistant', content: 'doing well' },
  ];

  describe('filterByRole', () => {
    it('returns only messages with given role', () => {
      const f = new MessageRoleFilter();
      const result = f.filterByRole(messages, 'user');
      assert.equal(result.length, 2);
      assert.ok(result.every(m => m.role === 'user'));
    });
    it('returns empty when no match', () => {
      const f = new MessageRoleFilter();
      assert.deepEqual(f.filterByRole(messages, 'tool'), []);
    });
    it('returns all system messages', () => {
      const f = new MessageRoleFilter();
      assert.equal(f.filterByRole(messages, 'system').length, 1);
    });
  });

  describe('excludeRole', () => {
    it('removes messages with given role', () => {
      const f = new MessageRoleFilter();
      const result = f.excludeRole(messages, 'system');
      assert.ok(result.every(m => m.role !== 'system'));
      assert.equal(result.length, messages.length - 1);
    });
    it('original array unchanged', () => {
      const f = new MessageRoleFilter();
      f.excludeRole(messages, 'user');
      assert.equal(messages.length, 5);
    });
  });

  describe('getLastByRole', () => {
    it('returns last message with given role', () => {
      const f = new MessageRoleFilter();
      const last = f.getLastByRole(messages, 'assistant');
      assert.equal(last?.content, 'doing well');
    });
    it('returns undefined when role not found', () => {
      const f = new MessageRoleFilter();
      assert.equal(f.getLastByRole(messages, 'tool'), undefined);
    });
  });

  describe('countByRole', () => {
    it('returns count for each role', () => {
      const f = new MessageRoleFilter();
      const counts = f.countByRole(messages);
      assert.equal(counts['user'], 2);
      assert.equal(counts['assistant'], 2);
      assert.equal(counts['system'], 1);
    });
    it('returns empty object for empty messages', () => {
      const f = new MessageRoleFilter();
      assert.deepEqual(f.countByRole([]), {});
    });
  });
});
