import { describe, it } from 'node:test';
import assert from 'node:assert';
import { Tracer } from '../../src/infra/tracer.js';

describe('Tracer', () => {
  it('should create and finish spans', () => {
    const tracer = new Tracer();
    const span = tracer.startSpan('test-op');

    assert.ok(span.spanId);
    assert.strictEqual(span.name, 'test-op');

    span.finish();
    assert.ok(span.duration > 0);
  });

  it('should support nested spans', () => {
    const tracer = new Tracer();
    const parent = tracer.startSpan('parent');
    const child = tracer.startSpan('child', parent.spanId);

    assert.strictEqual(child.parentId, parent.spanId);

    child.finish();
    parent.finish();
  });

  it('should add tags to spans', () => {
    const tracer = new Tracer();
    const span = tracer.startSpan('test-op');

    span.setTag('http.method', 'GET');
    span.setTag('http.status', 200);

    assert.strictEqual(span.tags['http.method'], 'GET');
    assert.strictEqual(span.tags['http.status'], 200);

    span.finish();
  });

  it('should export completed spans', () => {
    const tracer = new Tracer();
    const span = tracer.startSpan('test-op');
    span.finish();

    const spans = tracer.export();
    assert.strictEqual(spans.length, 1);
    assert.strictEqual(spans[0].name, 'test-op');
    assert.ok(spans[0].duration !== undefined);
  });
});
