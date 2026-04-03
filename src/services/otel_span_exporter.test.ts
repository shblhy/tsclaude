import { describe, it, expect } from 'vitest';
import { OtelSpanExporter } from './otel_span_exporter';

describe('OtelSpanExporter', () => {
  describe('addSpan', () => {
    it('stores span in buffer', () => {
      const exporter = new OtelSpanExporter();
      exporter.addSpan({ name: 'tool.bash', traceId: 't1', spanId: 's1', duration: 100 });
      expect(exporter.bufferSize()).toBe(1);
    });

    it('accumulates multiple spans', () => {
      const exporter = new OtelSpanExporter();
      exporter.addSpan({ name: 'a', traceId: 't1', spanId: 's1', duration: 10 });
      exporter.addSpan({ name: 'b', traceId: 't1', spanId: 's2', duration: 20 });
      expect(exporter.bufferSize()).toBe(2);
    });
  });

  describe('export', () => {
    it('returns all buffered spans', () => {
      const exporter = new OtelSpanExporter();
      exporter.addSpan({ name: 'tool.read', traceId: 't2', spanId: 's3', duration: 5 });
      const spans = exporter.export();
      expect(spans.length).toBe(1);
      expect(spans[0].name).toBe('tool.read');
    });

    it('clears buffer after export', () => {
      const exporter = new OtelSpanExporter();
      exporter.addSpan({ name: 'x', traceId: 't1', spanId: 's1', duration: 1 });
      exporter.export();
      expect(exporter.bufferSize()).toBe(0);
    });

    it('returns empty array when buffer is empty', () => {
      const exporter = new OtelSpanExporter();
      expect(exporter.export()).toEqual([]);
    });
  });

  describe('formatSpan', () => {
    it('includes name, traceId, spanId, duration', () => {
      const exporter = new OtelSpanExporter();
      const span = { name: 'op', traceId: 'abc', spanId: 'def', duration: 42 };
      const formatted = exporter.formatSpan(span);
      expect(formatted).toContain('op');
      expect(formatted).toContain('abc');
      expect(formatted).toContain('42');
    });
  });

  describe('totalDuration', () => {
    it('sums duration of all buffered spans', () => {
      const exporter = new OtelSpanExporter();
      exporter.addSpan({ name: 'a', traceId: 't', spanId: 's1', duration: 10 });
      exporter.addSpan({ name: 'b', traceId: 't', spanId: 's2', duration: 30 });
      expect(exporter.totalDuration()).toBe(40);
    });

    it('returns 0 when empty', () => {
      expect(new OtelSpanExporter().totalDuration()).toBe(0);
    });
  });

  describe('filterByName', () => {
    it('returns spans matching name prefix', () => {
      const exporter = new OtelSpanExporter();
      exporter.addSpan({ name: 'tool.bash', traceId: 't', spanId: 's1', duration: 1 });
      exporter.addSpan({ name: 'tool.read', traceId: 't', spanId: 's2', duration: 2 });
      exporter.addSpan({ name: 'api.call', traceId: 't', spanId: 's3', duration: 3 });
      const result = exporter.filterByName('tool.');
      expect(result.length).toBe(2);
    });
  });
});
