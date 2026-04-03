import { describe, it } from 'node:test';
import assert from 'node:assert';
import { CorrelationContext } from '../../src/infra/correlation_context.js';

describe('CorrelationContext', () => {
  it('should store and retrieve correlation id', () => {
    const ctx = new CorrelationContext();
    const id = ctx.getId();

    assert.ok(id);
    assert.strictEqual(ctx.getId(), id);
  });

  it('should set custom correlation id', () => {
    const ctx = new CorrelationContext();
    ctx.setId('custom-id');

    assert.strictEqual(ctx.getId(), 'custom-id');
  });

  it('should store metadata', () => {
    const ctx = new CorrelationContext();
    ctx.set('userId', '123');
    ctx.set('requestPath', '/api/users');

    assert.strictEqual(ctx.get('userId'), '123');
    assert.strictEqual(ctx.get('requestPath'), '/api/users');
  });

  it('should export all data', () => {
    const ctx = new CorrelationContext();
    ctx.set('key1', 'value1');
    ctx.set('key2', 'value2');

    const data = ctx.export();
    assert.ok(data.correlationId);
    assert.strictEqual(data.metadata.key1, 'value1');
    assert.strictEqual(data.metadata.key2, 'value2');
  });

  it('should import data', () => {
    const ctx1 = new CorrelationContext();
    ctx1.setId('test-id');
    ctx1.set('key', 'value');

    const ctx2 = new CorrelationContext();
    ctx2.import(ctx1.export());

    assert.strictEqual(ctx2.getId(), 'test-id');
    assert.strictEqual(ctx2.get('key'), 'value');
  });
});
