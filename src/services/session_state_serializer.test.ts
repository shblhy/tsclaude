/**
 * Tests for SessionStateSerializer
 */
import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { SessionStateSerializer } from './session_state_serializer.js';

describe('SessionStateSerializer', () => {
  const sampleState = {
    sessionId: 'sess-001',
    userId: 'user-42',
    messages: [
      { role: 'user', content: 'Hello' },
      { role: 'assistant', content: 'Hi there!' },
    ],
    metadata: { createdAt: 1700000000000, model: 'claude-3' },
  };

  describe('serialize', () => {
    it('serializes a state object to a JSON string', () => {
      const serializer = new SessionStateSerializer();
      const result = serializer.serialize(sampleState);
      assert.equal(typeof result, 'string');
    });

    it('serialized string can be parsed back to object', () => {
      const serializer = new SessionStateSerializer();
      const json = serializer.serialize(sampleState);
      const parsed = JSON.parse(json);
      assert.equal(parsed.sessionId, 'sess-001');
    });

    it('includes a version field', () => {
      const serializer = new SessionStateSerializer();
      const parsed = JSON.parse(serializer.serialize(sampleState));
      assert.ok('_version' in parsed);
    });

    it('version field is a number', () => {
      const serializer = new SessionStateSerializer();
      const parsed = JSON.parse(serializer.serialize(sampleState));
      assert.equal(typeof parsed._version, 'number');
    });

    it('serializes empty object', () => {
      const serializer = new SessionStateSerializer();
      const result = serializer.serialize({});
      assert.equal(typeof result, 'string');
      const parsed = JSON.parse(result);
      assert.ok('_version' in parsed);
    });
  });

  describe('deserialize', () => {
    it('deserializes a previously serialized state', () => {
      const serializer = new SessionStateSerializer();
      const json = serializer.serialize(sampleState);
      const restored = serializer.deserialize(json);
      assert.equal(restored.sessionId, 'sess-001');
    });

    it('removes the _version field from deserialized result', () => {
      const serializer = new SessionStateSerializer();
      const json = serializer.serialize(sampleState);
      const restored = serializer.deserialize(json);
      assert.equal('_version' in restored, false);
    });

    it('preserves nested objects', () => {
      const serializer = new SessionStateSerializer();
      const json = serializer.serialize(sampleState);
      const restored = serializer.deserialize(json);
      assert.equal(restored.messages.length, 2);
      assert.equal(restored.messages[0].role, 'user');
    });

    it('throws on invalid JSON', () => {
      const serializer = new SessionStateSerializer();
      assert.throws(() => serializer.deserialize('not-json'), /SyntaxError|Invalid/);
    });

    it('deserializes plain JSON without _version field', () => {
      const serializer = new SessionStateSerializer();
      const plain = JSON.stringify({ key: 'value' });
      const restored = serializer.deserialize(plain);
      assert.equal(restored.key, 'value');
    });
  });

  describe('isValid', () => {
    it('returns true for serialized state', () => {
      const serializer = new SessionStateSerializer();
      const json = serializer.serialize(sampleState);
      assert.equal(serializer.isValid(json), true);
    });

    it('returns false for empty string', () => {
      const serializer = new SessionStateSerializer();
      assert.equal(serializer.isValid(''), false);
    });

    it('returns false for invalid JSON', () => {
      const serializer = new SessionStateSerializer();
      assert.equal(serializer.isValid('{bad json'), false);
    });

    it('returns false for JSON array (not object)', () => {
      const serializer = new SessionStateSerializer();
      assert.equal(serializer.isValid('[1,2,3]'), false);
    });

    it('returns true for valid plain JSON object', () => {
      const serializer = new SessionStateSerializer();
      assert.equal(serializer.isValid('{"key":"value"}'), true);
    });
  });
});
