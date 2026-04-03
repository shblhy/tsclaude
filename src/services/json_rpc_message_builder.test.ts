import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { JsonRpcMessageBuilder } from './json_rpc_message_builder.js';

describe('JsonRpcMessageBuilder', () => {
  describe('buildRequest', () => {
    it('includes jsonrpc 2.0', () => {
      const b = new JsonRpcMessageBuilder();
      const r = b.buildRequest('tools/list', {});
      assert.equal(r.jsonrpc, '2.0');
    });

    it('includes method', () => {
      const b = new JsonRpcMessageBuilder();
      const r = b.buildRequest('tools/call', { name: 'read' });
      assert.equal(r.method, 'tools/call');
    });

    it('includes params', () => {
      const b = new JsonRpcMessageBuilder();
      const r = b.buildRequest('tools/call', { name: 'read' });
      assert.deepEqual(r.params, { name: 'read' });
    });

    it('assigns incrementing id', () => {
      const b = new JsonRpcMessageBuilder();
      const r1 = b.buildRequest('method', {});
      const r2 = b.buildRequest('method', {});
      assert.notEqual(r1.id, r2.id);
    });
  });

  describe('buildResponse', () => {
    it('includes jsonrpc 2.0', () => {
      const b = new JsonRpcMessageBuilder();
      const r = b.buildResponse(1, { result: 'ok' });
      assert.equal(r.jsonrpc, '2.0');
    });

    it('includes id and result', () => {
      const b = new JsonRpcMessageBuilder();
      const r = b.buildResponse(42, { data: 'value' });
      assert.equal(r.id, 42);
      assert.deepEqual(r.result, { data: 'value' });
    });
  });

  describe('buildError', () => {
    it('includes error code and message', () => {
      const b = new JsonRpcMessageBuilder();
      const r = b.buildError(1, -32600, 'Invalid request');
      assert.equal(r.error.code, -32600);
      assert.equal(r.error.message, 'Invalid request');
    });

    it('includes id', () => {
      const b = new JsonRpcMessageBuilder();
      const r = b.buildError(5, -32601, 'Method not found');
      assert.equal(r.id, 5);
    });
  });

  describe('isRequest', () => {
    it('identifies request by method field', () => {
      const b = new JsonRpcMessageBuilder();
      assert.ok(b.isRequest({ jsonrpc: '2.0', method: 'test', id: 1 }));
    });

    it('rejects response without method', () => {
      const b = new JsonRpcMessageBuilder();
      assert.ok(!b.isRequest({ jsonrpc: '2.0', result: 'ok', id: 1 }));
    });
  });

  describe('parseId', () => {
    it('parses numeric id', () => {
      const b = new JsonRpcMessageBuilder();
      assert.equal(b.parseId({ id: 42 }), 42);
    });

    it('parses string id', () => {
      const b = new JsonRpcMessageBuilder();
      assert.equal(b.parseId({ id: 'req-1' }), 'req-1');
    });

    it('returns null for no id', () => {
      const b = new JsonRpcMessageBuilder();
      assert.equal(b.parseId({}), null);
    });
  });
});
