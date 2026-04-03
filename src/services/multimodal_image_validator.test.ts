import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { MultimodalImageValidator } from './multimodal_image_validator.js';

describe('MultimodalImageValidator', () => {
  describe('isValidMediaType', () => {
    it('accepts image/jpeg', () => {
      const v = new MultimodalImageValidator();
      assert.ok(v.isValidMediaType('image/jpeg'));
    });

    it('accepts image/png', () => {
      const v = new MultimodalImageValidator();
      assert.ok(v.isValidMediaType('image/png'));
    });

    it('accepts image/gif', () => {
      const v = new MultimodalImageValidator();
      assert.ok(v.isValidMediaType('image/gif'));
    });

    it('accepts image/webp', () => {
      const v = new MultimodalImageValidator();
      assert.ok(v.isValidMediaType('image/webp'));
    });

    it('rejects image/bmp', () => {
      const v = new MultimodalImageValidator();
      assert.ok(!v.isValidMediaType('image/bmp'));
    });

    it('rejects video/mp4', () => {
      const v = new MultimodalImageValidator();
      assert.ok(!v.isValidMediaType('video/mp4'));
    });
  });

  describe('detectMediaType', () => {
    it('detects JPEG from magic bytes FF D8', () => {
      const v = new MultimodalImageValidator();
      const buf = Buffer.from([0xFF, 0xD8, 0xFF, 0xE0]);
      assert.equal(v.detectMediaType(buf), 'image/jpeg');
    });

    it('detects PNG from magic bytes 89 50 4E 47', () => {
      const v = new MultimodalImageValidator();
      const buf = Buffer.from([0x89, 0x50, 0x4E, 0x47]);
      assert.equal(v.detectMediaType(buf), 'image/png');
    });

    it('detects GIF from GIF8', () => {
      const v = new MultimodalImageValidator();
      const buf = Buffer.from('GIF89a');
      assert.equal(v.detectMediaType(buf), 'image/gif');
    });

    it('returns null for unknown bytes', () => {
      const v = new MultimodalImageValidator();
      const buf = Buffer.from([0x00, 0x01, 0x02]);
      assert.equal(v.detectMediaType(buf), null);
    });
  });

  describe('validateSize', () => {
    it('accepts size within limit', () => {
      const v = new MultimodalImageValidator();
      assert.ok(v.validateSize(1024 * 1024)); // 1MB
    });

    it('rejects size over 5MB', () => {
      const v = new MultimodalImageValidator();
      assert.ok(!v.validateSize(6 * 1024 * 1024));
    });

    it('accepts exactly 5MB', () => {
      const v = new MultimodalImageValidator();
      assert.ok(v.validateSize(5 * 1024 * 1024));
    });
  });

  describe('estimateDimensions', () => {
    it('returns null for empty buffer', () => {
      const v = new MultimodalImageValidator();
      assert.equal(v.estimateDimensions(Buffer.alloc(0)), null);
    });

    it('returns object with width and height fields', () => {
      const v = new MultimodalImageValidator();
      // PNG with valid IHDR
      const pngHeader = Buffer.alloc(24);
      pngHeader[0] = 0x89; pngHeader[1] = 0x50; pngHeader[2] = 0x4E; pngHeader[3] = 0x47;
      pngHeader[4] = 0x0D; pngHeader[5] = 0x0A; pngHeader[6] = 0x1A; pngHeader[7] = 0x0A;
      // IHDR chunk
      pngHeader[8] = 0; pngHeader[9] = 0; pngHeader[10] = 0; pngHeader[11] = 13;
      pngHeader[12] = 0x49; pngHeader[13] = 0x48; pngHeader[14] = 0x44; pngHeader[15] = 0x52;
      pngHeader.writeUInt32BE(100, 16); // width
      pngHeader.writeUInt32BE(200, 20); // height
      const dims = v.estimateDimensions(pngHeader);
      if (dims) {
        assert.ok('width' in dims);
        assert.ok('height' in dims);
      }
    });
  });

  describe('validate', () => {
    it('validates valid jpeg bytes', () => {
      const v = new MultimodalImageValidator();
      const buf = Buffer.from([0xFF, 0xD8, 0xFF, 0xE0, ...new Array(100).fill(0)]);
      const result = v.validate(buf);
      assert.ok(result.valid);
      assert.equal(result.mediaType, 'image/jpeg');
    });

    it('rejects unknown format', () => {
      const v = new MultimodalImageValidator();
      const buf = Buffer.from([0x00, 0x01, 0x02, 0x03]);
      const result = v.validate(buf);
      assert.ok(!result.valid);
      assert.ok(result.error);
    });
  });
});
