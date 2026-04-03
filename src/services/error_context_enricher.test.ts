/**
 * ErrorContextEnricher 测试
 *
 * 运行: npx tsx src/services/error_context_enricher.test.ts
 */

import { ErrorContextEnricher } from './error_context_enricher.js';

function assert(condition: boolean, message: string): void {
  if (!condition) throw new Error(`Assertion failed: ${message}`);
}

function assertEqual<T>(a: T, b: T, message: string): void {
  if (a !== b) throw new Error(`Assertion failed: ${message}\n  expected: ${JSON.stringify(b)}\n  got:      ${JSON.stringify(a)}`);
}

// ─── 测试用例 ────────────────────────────────────────────────────────

function testEnrichBasicError() {
  const enricher = new ErrorContextEnricher();
  const err = new Error('Something went wrong');
  const enriched = enricher.enrich(err, { operation: 'tool_execution', tool: 'Bash' });

  assert(enriched.message.includes('Something went wrong'), 'should keep original message');
  assertEqual(enriched.context.operation, 'tool_execution', 'context.operation should be set');
  assertEqual(enriched.context.tool, 'Bash', 'context.tool should be set');
  console.log('✓ testEnrichBasicError');
}

function testEnrichWithTimestamp() {
  const enricher = new ErrorContextEnricher({ includeTimestamp: true });
  const err = new Error('oops');
  const enriched = enricher.enrich(err, {});
  assert(typeof enriched.timestamp === 'number', 'should include timestamp');
  assert(enriched.timestamp! > 0, 'timestamp should be positive');
  console.log('✓ testEnrichWithTimestamp');
}

function testEnrichWithoutTimestamp() {
  const enricher = new ErrorContextEnricher({ includeTimestamp: false });
  const err = new Error('oops');
  const enriched = enricher.enrich(err, {});
  assert(enriched.timestamp === undefined, 'should not include timestamp when disabled');
  console.log('✓ testEnrichWithoutTimestamp');
}

function testEnrichPreservesStack() {
  const enricher = new ErrorContextEnricher();
  const err = new Error('test error');
  const enriched = enricher.enrich(err, {});
  assert(enriched.stack !== undefined, 'should preserve original stack trace');
  assert(enriched.stack!.includes('test error'), 'stack should contain error message');
  console.log('✓ testEnrichPreservesStack');
}

function testEnrichNonErrorObject() {
  const enricher = new ErrorContextEnricher();
  const enriched = enricher.enrich('string error', { phase: 'parse' });
  assert(enriched.message.includes('string error'), 'should handle string errors');
  assertEqual(enriched.context.phase, 'parse', 'context should be preserved');
  console.log('✓ testEnrichNonErrorObject');
}

function testMergeContextLayers() {
  const enricher = new ErrorContextEnricher();
  enricher.setBaseContext({ sessionId: 'abc123', model: 'claude-sonnet' });
  const err = new Error('api error');
  const enriched = enricher.enrich(err, { requestId: 'req_001' });

  assertEqual(enriched.context.sessionId, 'abc123', 'base context should be included');
  assertEqual(enriched.context.model, 'claude-sonnet', 'base model should be included');
  assertEqual(enriched.context.requestId, 'req_001', 'call context should override/merge');
  console.log('✓ testMergeContextLayers');
}

function testCallContextOverridesBase() {
  const enricher = new ErrorContextEnricher();
  enricher.setBaseContext({ model: 'claude-haiku' });
  const err = new Error('error');
  const enriched = enricher.enrich(err, { model: 'claude-opus' });
  assertEqual(enriched.context.model, 'claude-opus', 'call context should override base');
  console.log('✓ testCallContextOverridesBase');
}

function testToString() {
  const enricher = new ErrorContextEnricher();
  const err = new Error('broken');
  const enriched = enricher.enrich(err, { tool: 'Read', file: '/etc/passwd' });
  const str = enriched.toString();
  assert(str.includes('broken'), 'toString should include message');
  assert(str.includes('Read'), 'toString should include context values');
  console.log('✓ testToString:', str);
}

function testErrorCode() {
  const enricher = new ErrorContextEnricher();
  const err = Object.assign(new Error('network error'), { code: 'ECONNREFUSED' });
  const enriched = enricher.enrich(err, {});
  assertEqual(enriched.code, 'ECONNREFUSED', 'should extract error code');
  console.log('✓ testErrorCode');
}

// ─── 运行测试 ────────────────────────────────────────────────────────

async function runTests() {
  try {
    testEnrichBasicError();
    testEnrichWithTimestamp();
    testEnrichWithoutTimestamp();
    testEnrichPreservesStack();
    testEnrichNonErrorObject();
    testMergeContextLayers();
    testCallContextOverridesBase();
    testToString();
    testErrorCode();
    console.log('\n✅ All ErrorContextEnricher tests passed');
  } catch (err) {
    console.error('\n❌ Test failed:', err);
    process.exit(1);
  }
}

runTests();
