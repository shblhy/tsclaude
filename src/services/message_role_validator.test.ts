/**
 * TDD: MessageRoleValidator
 *
 * 对应 Claude Code 的 normalizeMessagesForAPI + ensureToolResultPairing
 * 验证消息数组中角色合法性，检测缺失 tool_result 配对等问题
 */

import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import {
  MessageRoleValidator,
  ValidationIssue,
} from './message_role_validator.js';

describe('MessageRoleValidator', () => {
  const v = new MessageRoleValidator();

  it('validates empty messages array as valid', () => {
    const result = v.validate([]);
    assert.equal(result.isValid, true);
    assert.equal(result.issues.length, 0);
  });

  it('validates simple user/assistant alternation', () => {
    const msgs = [
      { role: 'user', content: 'hello' },
      { role: 'assistant', content: 'hi' },
    ];
    const result = v.validate(msgs);
    assert.equal(result.isValid, true);
  });

  it('detects consecutive user messages', () => {
    const msgs = [
      { role: 'user', content: 'msg1' },
      { role: 'user', content: 'msg2' },
    ];
    const result = v.validate(msgs);
    assert.equal(result.isValid, false);
    assert.ok(result.issues.some((i: ValidationIssue) => i.code === 'CONSECUTIVE_SAME_ROLE'));
  });

  it('detects consecutive assistant messages', () => {
    const msgs = [
      { role: 'assistant', content: 'msg1' },
      { role: 'assistant', content: 'msg2' },
    ];
    const result = v.validate(msgs);
    assert.equal(result.isValid, false);
    assert.ok(result.issues.some((i: ValidationIssue) => i.code === 'CONSECUTIVE_SAME_ROLE'));
  });

  it('requires first message to be user', () => {
    const msgs = [
      { role: 'assistant', content: 'hello' },
    ];
    const result = v.validate(msgs);
    assert.equal(result.isValid, false);
    assert.ok(result.issues.some((i: ValidationIssue) => i.code === 'FIRST_MESSAGE_NOT_USER'));
  });

  it('detects invalid role strings', () => {
    const msgs = [
      { role: 'system', content: 'bad role' },
    ];
    const result = v.validate(msgs);
    assert.equal(result.isValid, false);
    assert.ok(result.issues.some((i: ValidationIssue) => i.code === 'INVALID_ROLE'));
  });

  it('detects missing tool_result for tool_use blocks', () => {
    const msgs = [
      { role: 'user', content: 'do something' },
      {
        role: 'assistant',
        content: [
          { type: 'tool_use', id: 'tool_abc', name: 'bash', input: {} },
        ],
      },
      { role: 'user', content: 'next message without tool_result' },
    ];
    const result = v.validate(msgs);
    assert.equal(result.isValid, false);
    assert.ok(result.issues.some((i: ValidationIssue) => i.code === 'MISSING_TOOL_RESULT'));
  });

  it('accepts proper tool_use + tool_result pairing', () => {
    const msgs = [
      { role: 'user', content: 'do something' },
      {
        role: 'assistant',
        content: [
          { type: 'tool_use', id: 'tool_abc', name: 'bash', input: {} },
        ],
      },
      {
        role: 'user',
        content: [
          { type: 'tool_result', tool_use_id: 'tool_abc', content: 'done' },
        ],
      },
    ];
    const result = v.validate(msgs);
    assert.equal(result.isValid, true);
  });

  it('detects empty content messages', () => {
    const msgs = [
      { role: 'user', content: '' },
    ];
    const result = v.validate(msgs);
    assert.ok(result.issues.some((i: ValidationIssue) => i.code === 'EMPTY_CONTENT'));
  });

  it('returns issue indexes for easy debugging', () => {
    const msgs = [
      { role: 'user', content: 'hi' },
      { role: 'user', content: 'again' },
    ];
    const result = v.validate(msgs);
    const issue = result.issues.find((i: ValidationIssue) => i.code === 'CONSECUTIVE_SAME_ROLE');
    assert.ok(issue);
    assert.equal(issue?.messageIndex, 1);
  });

  it('countRoles returns role distribution', () => {
    const msgs = [
      { role: 'user', content: 'a' },
      { role: 'assistant', content: 'b' },
      { role: 'user', content: 'c' },
    ];
    const counts = v.countRoles(msgs);
    assert.equal(counts.user, 2);
    assert.equal(counts.assistant, 1);
  });

  it('isProperlyAlternating returns true for ideal conversation', () => {
    const msgs = [
      { role: 'user', content: '1' },
      { role: 'assistant', content: '2' },
      { role: 'user', content: '3' },
      { role: 'assistant', content: '4' },
    ];
    assert.equal(v.isProperlyAlternating(msgs), true);
  });
});
