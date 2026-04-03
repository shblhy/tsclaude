import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { ConversationReplayValidator } from './conversation_replay_validator.js';

describe('ConversationReplayValidator', () => {
  describe('validateMessage', () => {
    it('accepts valid user message', () => {
      const v = new ConversationReplayValidator();
      const result = v.validateMessage({ role: 'user', content: 'hello' });
      assert.ok(result.valid);
    });

    it('accepts valid assistant message', () => {
      const v = new ConversationReplayValidator();
      const result = v.validateMessage({ role: 'assistant', content: 'hi there' });
      assert.ok(result.valid);
    });

    it('rejects message with no role', () => {
      const v = new ConversationReplayValidator();
      const result = v.validateMessage({ role: '', content: 'hello' });
      assert.ok(!result.valid);
    });

    it('rejects message with empty content', () => {
      const v = new ConversationReplayValidator();
      const result = v.validateMessage({ role: 'user', content: '' });
      assert.ok(!result.valid);
    });

    it('rejects invalid role', () => {
      const v = new ConversationReplayValidator();
      const result = v.validateMessage({ role: 'system', content: 'hello' });
      assert.ok(!result.valid);
    });
  });

  describe('validateSequence', () => {
    it('accepts alternating user/assistant', () => {
      const v = new ConversationReplayValidator();
      const msgs = [
        { role: 'user', content: 'hello' },
        { role: 'assistant', content: 'hi' },
        { role: 'user', content: 'how are you' },
        { role: 'assistant', content: 'good' },
      ];
      assert.ok(v.validateSequence(msgs).valid);
    });

    it('requires first message to be user', () => {
      const v = new ConversationReplayValidator();
      const msgs = [{ role: 'assistant', content: 'hi' }];
      assert.ok(!v.validateSequence(msgs).valid);
    });

    it('rejects consecutive same roles', () => {
      const v = new ConversationReplayValidator();
      const msgs = [
        { role: 'user', content: 'hello' },
        { role: 'user', content: 'again' },
      ];
      assert.ok(!v.validateSequence(msgs).valid);
    });

    it('accepts empty sequence', () => {
      const v = new ConversationReplayValidator();
      assert.ok(v.validateSequence([]).valid);
    });
  });

  describe('validateReplay', () => {
    it('accepts valid replay with matching message count', () => {
      const v = new ConversationReplayValidator();
      const original = [
        { role: 'user', content: 'hello' },
        { role: 'assistant', content: 'hi' },
      ];
      const replay = [
        { role: 'user', content: 'hello' },
        { role: 'assistant', content: 'hi' },
      ];
      assert.ok(v.validateReplay(original, replay).valid);
    });

    it('rejects replay with different message count', () => {
      const v = new ConversationReplayValidator();
      const original = [{ role: 'user', content: 'hello' }];
      const replay = [
        { role: 'user', content: 'hello' },
        { role: 'assistant', content: 'hi' },
      ];
      assert.ok(!v.validateReplay(original, replay).valid);
    });

    it('rejects replay with mismatched roles', () => {
      const v = new ConversationReplayValidator();
      const original = [{ role: 'user', content: 'hello' }];
      const replay = [{ role: 'assistant', content: 'hello' }];
      assert.ok(!v.validateReplay(original, replay).valid);
    });
  });

  describe('getMessageCount', () => {
    it('counts messages by role', () => {
      const v = new ConversationReplayValidator();
      const msgs = [
        { role: 'user', content: 'a' },
        { role: 'assistant', content: 'b' },
        { role: 'user', content: 'c' },
      ];
      const counts = v.getMessageCount(msgs);
      assert.equal(counts.user, 2);
      assert.equal(counts.assistant, 1);
    });

    it('returns zeros for empty', () => {
      const v = new ConversationReplayValidator();
      const counts = v.getMessageCount([]);
      assert.equal(counts.user, 0);
      assert.equal(counts.assistant, 0);
    });
  });
});
