import { describe, it, expect, beforeEach } from 'vitest';
import { RequestIdTraceCorrelator } from './request_id_trace_correlator';

describe('RequestIdTraceCorrelator', () => {
  let correlator: RequestIdTraceCorrelator;

  beforeEach(() => {
    correlator = new RequestIdTraceCorrelator();
  });

  it('starts with no records', () => {
    expect(correlator.size()).toBe(0);
  });

  it('record associates requestId with traceId', () => {
    correlator.record('req-1', 'trace-abc');
    expect(correlator.getTraceId('req-1')).toBe('trace-abc');
  });

  it('getRequestId finds requestId by traceId', () => {
    correlator.record('req-2', 'trace-xyz');
    expect(correlator.getRequestId('trace-xyz')).toBe('req-2');
  });

  it('returns undefined for unknown requestId', () => {
    expect(correlator.getTraceId('missing')).toBeUndefined();
  });

  it('returns undefined for unknown traceId', () => {
    expect(correlator.getRequestId('missing-trace')).toBeUndefined();
  });

  it('multiple records stored independently', () => {
    correlator.record('req-1', 'trace-1');
    correlator.record('req-2', 'trace-2');
    expect(correlator.size()).toBe(2);
  });

  it('remove deletes both forward and reverse mappings', () => {
    correlator.record('req-1', 'trace-1');
    correlator.remove('req-1');
    expect(correlator.getTraceId('req-1')).toBeUndefined();
    expect(correlator.getRequestId('trace-1')).toBeUndefined();
    expect(correlator.size()).toBe(0);
  });

  it('hasRequest returns correct boolean', () => {
    correlator.record('req-a', 'trace-a');
    expect(correlator.hasRequest('req-a')).toBe(true);
    expect(correlator.hasRequest('req-z')).toBe(false);
  });

  it('list returns all stored request entries', () => {
    correlator.record('r1', 't1');
    correlator.record('r2', 't2');
    const entries = correlator.list();
    expect(entries).toHaveLength(2);
    expect(entries.map(e => e.requestId)).toContain('r1');
    expect(entries.map(e => e.requestId)).toContain('r2');
  });

  it('clear removes all records', () => {
    correlator.record('r1', 't1');
    correlator.record('r2', 't2');
    correlator.clear();
    expect(correlator.size()).toBe(0);
  });

  it('overwriting requestId updates trace mapping', () => {
    correlator.record('req-1', 'trace-old');
    correlator.record('req-1', 'trace-new');
    expect(correlator.getTraceId('req-1')).toBe('trace-new');
    expect(correlator.getRequestId('trace-new')).toBe('req-1');
  });
});
