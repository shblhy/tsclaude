/**
 * Tests for OutputFormatDetector
 */
import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { OutputFormatDetector, OutputFormat } from './output_format_detector.js';

describe('OutputFormatDetector', () => {
  describe('detect', () => {
    it('detects JSON object', () => {
      const d = new OutputFormatDetector();
      assert.equal(d.detect('{"key":"value"}'), OutputFormat.JSON);
    });
    it('detects JSON array', () => {
      const d = new OutputFormatDetector();
      assert.equal(d.detect('[1,2,3]'), OutputFormat.JSON);
    });
    it('detects markdown with headers', () => {
      const d = new OutputFormatDetector();
      assert.equal(d.detect('# Title\nsome content'), OutputFormat.Markdown);
    });
    it('detects markdown with code blocks', () => {
      const d = new OutputFormatDetector();
      assert.equal(d.detect('```js\ncode\n```'), OutputFormat.Markdown);
    });
    it('detects XML', () => {
      const d = new OutputFormatDetector();
      assert.equal(d.detect('<root><item>value</item></root>'), OutputFormat.XML);
    });
    it('detects CSV by comma-separated lines', () => {
      const d = new OutputFormatDetector();
      assert.equal(d.detect('name,age,city\nAlice,30,NYC'), OutputFormat.CSV);
    });
    it('returns plain text for simple text', () => {
      const d = new OutputFormatDetector();
      assert.equal(d.detect('just some plain text'), OutputFormat.PlainText);
    });
    it('handles empty string as plain text', () => {
      const d = new OutputFormatDetector();
      assert.equal(d.detect(''), OutputFormat.PlainText);
    });
  });

  describe('isStructured', () => {
    it('JSON is structured', () => {
      const d = new OutputFormatDetector();
      assert.equal(d.isStructured(OutputFormat.JSON), true);
    });
    it('XML is structured', () => {
      const d = new OutputFormatDetector();
      assert.equal(d.isStructured(OutputFormat.XML), true);
    });
    it('CSV is structured', () => {
      const d = new OutputFormatDetector();
      assert.equal(d.isStructured(OutputFormat.CSV), true);
    });
    it('plain text is not structured', () => {
      const d = new OutputFormatDetector();
      assert.equal(d.isStructured(OutputFormat.PlainText), false);
    });
    it('markdown is not structured', () => {
      const d = new OutputFormatDetector();
      assert.equal(d.isStructured(OutputFormat.Markdown), false);
    });
  });
});
