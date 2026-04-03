import { describe, it, expect } from 'vitest';
import {
  OutputFormatter,
  parseOutputFormat,
  formatExitCode,
} from './output_format';

describe('parseOutputFormat', () => {
  it('undefined-returns-text', () => {
    expect(parseOutputFormat(undefined)).toBe('text');
  });
  it('empty-returns-text', () => {
    expect(parseOutputFormat('')).toBe('text');
  });
  it('text-returns-text', () => {
    expect(parseOutputFormat('text')).toBe('text');
  });
  it('json-returns-json', () => {
    expect(parseOutputFormat('json')).toBe('json');
  });
  it('stream-json-returns-stream-json', () => {
    expect(parseOutputFormat('stream-json')).toBe('stream-json');
  });
  it('invalid-throws', () => {
    expect(() => parseOutputFormat('xml')).toThrow();
  });
});

describe('formatExitCode', () => {
  it('success-0', () => {
    expect(formatExitCode('success')).toBe(0);
  });
  it('error-during-execution-1', () => {
    expect(formatExitCode('error_during_execution')).toBe(1);
  });
  it('error-max-turns-2', () => {
    expect(formatExitCode('error_max_turns')).toBe(2);
  });
});

describe('OutputFormatter', () => {
  describe('text mode', () => {
    it('getTextResult-empty', () => {
      const f = new OutputFormatter('text');
      expect(f.getTextResult()).toBe('');
    });
    it('getTextResult-accumulates', () => {
      const f = new OutputFormatter('text');
      f.onText('Hello ');
      f.onText('World');
      expect(f.getTextResult()).toBe('Hello World');
    });
    it('no-writer-called', () => {
      const lines: string[] = [];
      const f = new OutputFormatter('text', l => lines.push(l));
      f.onText('hi');
      expect(lines.length).toBe(0);
    });
  });

  describe('stream-json mode', () => {
    it('onText-emits-line', () => {
      const lines: string[] = [];
      const f = new OutputFormatter('stream-json', l => lines.push(l));
      f.onText('hello');
      expect(lines.length).toBe(1);
      const parsed = JSON.parse(lines[0]);
      expect(parsed.type).toBe('assistant');
    });
    it('finish-emits-result', () => {
      const lines: string[] = [];
      const f = new OutputFormatter('stream-json', l => lines.push(l));
      f.finish();
      expect(lines.length).toBe(1);
      const parsed = JSON.parse(lines[0]);
      expect(parsed.type).toBe('result');
    });
    it('onUsage-emits', () => {
      const lines: string[] = [];
      const f = new OutputFormatter('stream-json', l => lines.push(l));
      f.onUsage(100, 50);
      expect(lines.length).toBe(1);
    });
  });

  describe('json mode - getFinalJson', () => {
    it('type-result', () => {
      const f = new OutputFormatter('json');
      expect(f.getFinalJson().type).toBe('result');
    });
    it('includes-text', () => {
      const f = new OutputFormatter('json');
      f.onText('answer');
      expect(f.getFinalJson().result).toBe('answer');
    });
    it('includes-session-id', () => {
      const f = new OutputFormatter('json');
      f.setSessionId('sess-123');
      expect(f.getFinalJson().session_id).toBe('sess-123');
    });
    it('includes-cost', () => {
      const f = new OutputFormatter('json');
      f.setCost(0.01);
      expect(f.getFinalJson().cost_usd).toBe(0.01);
    });
    it('includes-duration', () => {
      const f = new OutputFormatter('json');
      f.setDuration(1500);
      expect(f.getFinalJson().duration_ms).toBe(1500);
    });
    it('error-subtype', () => {
      const f = new OutputFormatter('json');
      f.setError('error_max_turns');
      expect(f.getFinalJson().subtype).toBe('error_max_turns');
    });
    it('no-usage-when-zero', () => {
      const f = new OutputFormatter('json');
      expect(f.getFinalJson().usage).toBeUndefined();
    });
    it('usage-when-nonzero', () => {
      const f = new OutputFormatter('json');
      f.setUsage(100, 50);
      expect(f.getFinalJson().usage).toEqual({ input_tokens: 100, output_tokens: 50 });
    });
  });
});
