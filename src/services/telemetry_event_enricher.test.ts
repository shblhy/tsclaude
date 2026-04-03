/**
 * TDD 测试：TelemetryEventEnricher
 *
 * 对应 Claude Code 的 telemetry_event_batcher.ts / telemetry.ts
 * 在遥测事件发送前自动附加标准化字段：
 * session_id / model / platform / version / timestamp
 */
import { describe, it, expect } from 'vitest';
import {
  TelemetryEventEnricher,
  type TelemetryEvent,
  type EnricherConfig,
} from './telemetry_event_enricher.js';

describe('TelemetryEventEnricher', () => {
  const config: EnricherConfig = {
    sessionId: 'sess-abc',
    model: 'claude-sonnet-4-5',
    platform: 'darwin',
    version: '2.1.0',
  };

  // ── enrich single event ───────────────────────────────────────────────────

  it('enrich attaches sessionId', () => {
    const enricher = new TelemetryEventEnricher(config);
    const ev = enricher.enrich({ name: 'tool_use', data: {} });
    expect(ev.sessionId).toBe('sess-abc');
  });

  it('enrich attaches model', () => {
    const enricher = new TelemetryEventEnricher(config);
    const ev = enricher.enrich({ name: 'tool_use', data: {} });
    expect(ev.model).toBe('claude-sonnet-4-5');
  });

  it('enrich attaches platform', () => {
    const enricher = new TelemetryEventEnricher(config);
    const ev = enricher.enrich({ name: 'tool_use', data: {} });
    expect(ev.platform).toBe('darwin');
  });

  it('enrich attaches version', () => {
    const enricher = new TelemetryEventEnricher(config);
    const ev = enricher.enrich({ name: 'tool_use', data: {} });
    expect(ev.version).toBe('2.1.0');
  });

  it('enrich attaches ISO timestamp', () => {
    const enricher = new TelemetryEventEnricher(config);
    const ev = enricher.enrich({ name: 'tool_use', data: {} });
    expect(typeof ev.timestamp).toBe('string');
    expect(() => new Date(ev.timestamp)).not.toThrow();
    expect(new Date(ev.timestamp).getTime()).toBeGreaterThan(0);
  });

  it('enrich preserves original event name and data', () => {
    const enricher = new TelemetryEventEnricher(config);
    const ev = enricher.enrich({ name: 'session_start', data: { foo: 'bar' } });
    expect(ev.name).toBe('session_start');
    expect(ev.data['foo']).toBe('bar');
  });

  // ── enrichAll batch ───────────────────────────────────────────────────────

  it('enrichAll enriches every event in array', () => {
    const enricher = new TelemetryEventEnricher(config);
    const events = [
      { name: 'a', data: {} },
      { name: 'b', data: {} },
    ];
    const enriched = enricher.enrichAll(events);
    expect(enriched).toHaveLength(2);
    expect(enriched.every((e) => e.sessionId === 'sess-abc')).toBe(true);
  });

  it('enrichAll on empty array returns empty array', () => {
    const enricher = new TelemetryEventEnricher(config);
    expect(enricher.enrichAll([])).toHaveLength(0);
  });

  // ── withExtra ────────────────────────────────────────────────────────────

  it('enrich with extra merges additional fields into data', () => {
    const enricher = new TelemetryEventEnricher(config);
    const ev = enricher.enrich({ name: 'x', data: { existing: 1 } }, { extra: 'val' });
    expect(ev.data['existing']).toBe(1);
    expect(ev.data['extra']).toBe('val');
  });

  // ── updateConfig ──────────────────────────────────────────────────────────

  it('updateConfig changes enriched fields for subsequent calls', () => {
    const enricher = new TelemetryEventEnricher(config);
    enricher.updateConfig({ model: 'claude-opus-4-5' });
    const ev = enricher.enrich({ name: 'x', data: {} });
    expect(ev.model).toBe('claude-opus-4-5');
  });

  it('updateConfig partial update preserves unchanged fields', () => {
    const enricher = new TelemetryEventEnricher(config);
    enricher.updateConfig({ model: 'new-model' });
    const ev = enricher.enrich({ name: 'x', data: {} });
    expect(ev.platform).toBe('darwin'); // unchanged
    expect(ev.version).toBe('2.1.0');  // unchanged
  });
});
