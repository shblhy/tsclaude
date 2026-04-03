import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { BridgeMessageProtocol } from './bridge_message_protocol.ts';

describe('BridgeMessageProtocol', () => {
  describe('encodeOutbound', () => {
    it('encodes-capabilities-message', () => {
      const msg = BridgeMessageProtocol.encodeOutbound({
        type: 'capabilities', tools: ['Bash', 'Read'], platform: 'darwin', cwd: '/tmp', version: '1.0.0'
      });
      const parsed = JSON.parse(msg);
      assert.equal(parsed.type, 'capabilities');
      assert.deepEqual(parsed.tools, ['Bash', 'Read']);
    });

    it('encodes-pong-message', () => {
      const msg = BridgeMessageProtocol.encodeOutbound({ type: 'pong' });
      const parsed = JSON.parse(msg);
      assert.equal(parsed.type, 'pong');
    });

    it('encodes-tool-use-message', () => {
      const msg = BridgeMessageProtocol.encodeOutbound({
        type: 'tool_use', toolName: 'Bash', input: { command: 'ls' }, toolUseId: 'id-1'
      });
      const parsed = JSON.parse(msg);
      assert.equal(parsed.type, 'tool_use');
      assert.equal(parsed.toolName, 'Bash');
    });
  });

  describe('decodeInbound', () => {
    it('decodes-query-message', () => {
      const raw = JSON.stringify({ type: 'query', prompt: 'hello', sessionId: 'sess-1' });
      const msg = BridgeMessageProtocol.decodeInbound(raw);
      assert.equal(msg.type, 'query');
    });

    it('decodes-ping-message', () => {
      const raw = JSON.stringify({ type: 'ping' });
      const msg = BridgeMessageProtocol.decodeInbound(raw);
      assert.equal(msg.type, 'ping');
    });

    it('throws-on-invalid-json', () => {
      assert.throws(() => BridgeMessageProtocol.decodeInbound('not-json'), /SyntaxError|JSON/);
    });
  });

  describe('isValidInbound', () => {
    it('valid-known-type', () => {
      const result = BridgeMessageProtocol.isValidInbound({ type: 'query', prompt: 'hi', sessionId: 'sid' });
      assert.equal(result, true);
    });

    it('invalid-missing-type', () => {
      const result = BridgeMessageProtocol.isValidInbound({ prompt: 'hi' });
      assert.equal(result, false);
    });

    it('invalid-unknown-type', () => {
      const result = BridgeMessageProtocol.isValidInbound({ type: 'unknown_type' });
      assert.equal(result, false);
    });
  });

  describe('getMessageType', () => {
    it('returns-type-field', () => {
      const type = BridgeMessageProtocol.getMessageType({ type: 'ping' });
      assert.equal(type, 'ping');
    });

    it('returns-null-no-type', () => {
      const type = BridgeMessageProtocol.getMessageType({});
      assert.equal(type, null);
    });
  });
});
