import { describe, it } from 'node:test';
import assert from 'node:assert';
import { TenantContext } from '../../src/infra/tenant_context.js';

describe('TenantContext', () => {
  it('should store and retrieve tenant id', () => {
    const ctx = new TenantContext('tenant-1');

    assert.strictEqual(ctx.getTenantId(), 'tenant-1');
  });

  it('should store tenant metadata', () => {
    const ctx = new TenantContext('tenant-1');
    ctx.set('plan', 'premium');
    ctx.set('region', 'us-east');

    assert.strictEqual(ctx.get('plan'), 'premium');
    assert.strictEqual(ctx.get('region'), 'us-east');
  });

  it('should check tenant isolation', () => {
    const ctx1 = new TenantContext('tenant-1');
    const ctx2 = new TenantContext('tenant-2');

    ctx1.set('data', 'secret');

    assert.strictEqual(ctx1.get('data'), 'secret');
    assert.strictEqual(ctx2.get('data'), undefined);
  });

  it('should export tenant data', () => {
    const ctx = new TenantContext('tenant-1');
    ctx.set('key', 'value');

    const data = ctx.export();
    assert.strictEqual(data.tenantId, 'tenant-1');
    assert.strictEqual(data.metadata.key, 'value');
  });

  it('should validate tenant access', () => {
    const ctx = new TenantContext('tenant-1');

    assert.strictEqual(ctx.canAccess('tenant-1'), true);
    assert.strictEqual(ctx.canAccess('tenant-2'), false);
  });
});
