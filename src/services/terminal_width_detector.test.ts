import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { TerminalWidthDetector } from './terminal_width_detector';

describe('TerminalWidthDetector', () => {
  it('should return numeric width', () => {
    const detector = new TerminalWidthDetector();
    const w = detector.detect();
    assert.equal(typeof w, 'number');
    assert.ok(w > 0);
  });

  it('should use override when set', () => {
    const detector = new TerminalWidthDetector({ override: 120 });
    assert.equal(detector.detect(), 120);
  });

  it('should fall back to default when no tty', () => {
    const detector = new TerminalWidthDetector({ defaultWidth: 80, forceFallback: true });
    assert.equal(detector.detect(), 80);
  });

  it('should clamp width to min', () => {
    const detector = new TerminalWidthDetector({ override: 10, minWidth: 40 });
    assert.equal(detector.detect(), 40);
  });

  it('should clamp width to max', () => {
    const detector = new TerminalWidthDetector({ override: 500, maxWidth: 220 });
    assert.equal(detector.detect(), 220);
  });

  it('should wrap text at detected width', () => {
    const detector = new TerminalWidthDetector({ override: 20 });
    const wrapped = detector.wrapText('Hello, this is a long sentence that needs wrapping.');
    const lines = wrapped.split('\n');
    for (const line of lines) {
      assert.ok(line.length <= 20, `line too long: "${line}"`);
    }
  });

  it('should report isTTY status', () => {
    const detector = new TerminalWidthDetector();
    assert.equal(typeof detector.isTTY(), 'boolean');
  });

  it('should use env variable COLUMNS if set', () => {
    process.env['COLUMNS'] = '100';
    const detector = new TerminalWidthDetector({ useEnvColumns: true });
    assert.equal(detector.detect(), 100);
    delete process.env['COLUMNS'];
  });
});
