import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { ImageContentTypeDetector } from "./image_content_type_detector.ts";

describe("ImageContentTypeDetector", () => {
  it("detects PNG from magic bytes", () => {
    const det = new ImageContentTypeDetector();
    const buf = Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]);
    assert.equal(det.detect(buf), "image/png");
  });

  it("detects JPEG from FF D8 FF magic", () => {
    const det = new ImageContentTypeDetector();
    const buf = Buffer.from([0xff, 0xd8, 0xff, 0xe0, 0x00, 0x10]);
    assert.equal(det.detect(buf), "image/jpeg");
  });

  it("detects GIF89a from header", () => {
    const det = new ImageContentTypeDetector();
    const buf = Buffer.from("GIF89a\x01\x00");
    assert.equal(det.detect(buf), "image/gif");
  });

  it("detects GIF87a from header", () => {
    const det = new ImageContentTypeDetector();
    const buf = Buffer.from("GIF87a\x01\x00");
    assert.equal(det.detect(buf), "image/gif");
  });

  it("detects WebP from RIFF...WEBP header", () => {
    const det = new ImageContentTypeDetector();
    const buf = Buffer.alloc(12);
    buf.write("RIFF", 0, "ascii");
    buf.writeUInt32LE(100, 4);
    buf.write("WEBP", 8, "ascii");
    assert.equal(det.detect(buf), "image/webp");
  });

  it("returns null for unknown magic bytes", () => {
    const det = new ImageContentTypeDetector();
    const buf = Buffer.from([0x00, 0x01, 0x02, 0x03]);
    assert.equal(det.detect(buf), null);
  });

  it("returns null for empty buffer", () => {
    const det = new ImageContentTypeDetector();
    const buf = Buffer.alloc(0);
    assert.equal(det.detect(buf), null);
  });

  it("returns null for too-short buffer", () => {
    const det = new ImageContentTypeDetector();
    const buf = Buffer.from([0x89, 0x50]);
    assert.equal(det.detect(buf), null);
  });

  it("detectFromPath falls back to extension when magic is unknown", () => {
    const det = new ImageContentTypeDetector();
    const buf = Buffer.from([0x00, 0x00, 0x00, 0x00, 0x00, 0x00, 0x00, 0x00, 0x00, 0x00, 0x00, 0x00]);
    assert.equal(det.detectFromPath("/img/photo.jpg", buf), "image/jpeg");
  });

  it("detectFromPath prefers magic bytes over extension", () => {
    const det = new ImageContentTypeDetector();
    // PNG magic bytes but .jpg extension
    const buf = Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]);
    assert.equal(det.detectFromPath("/img/photo.jpg", buf), "image/png");
  });

  it("isImage returns true for known image buffer", () => {
    const det = new ImageContentTypeDetector();
    const buf = Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]);
    assert.equal(det.isImage(buf), true);
  });

  it("isImage returns false for non-image buffer", () => {
    const det = new ImageContentTypeDetector();
    const buf = Buffer.from("hello world");
    assert.equal(det.isImage(buf), false);
  });
});
