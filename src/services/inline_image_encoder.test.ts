import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { InlineImageEncoder } from "./inline_image_encoder.ts";

describe("InlineImageEncoder", () => {
  it("encodes PNG buffer to base64 with correct media type", () => {
    const encoder = new InlineImageEncoder();
    const pngBuffer = Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]);
    const result = encoder.encodeBuffer(pngBuffer, "image/png");
    assert.equal(result.type, "image");
    assert.equal(result.source.type, "base64");
    assert.equal(result.source.media_type, "image/png");
    assert.equal(result.source.data, pngBuffer.toString("base64"));
  });

  it("encodes JPEG buffer with image/jpeg media type", () => {
    const encoder = new InlineImageEncoder();
    const jpegBuffer = Buffer.from([0xff, 0xd8, 0xff, 0xe0]);
    const result = encoder.encodeBuffer(jpegBuffer, "image/jpeg");
    assert.equal(result.source.media_type, "image/jpeg");
  });

  it("encodes GIF buffer with image/gif media type", () => {
    const encoder = new InlineImageEncoder();
    const gifBuffer = Buffer.from("GIF89a");
    const result = encoder.encodeBuffer(gifBuffer, "image/gif");
    assert.equal(result.source.media_type, "image/gif");
  });

  it("encodes WebP buffer with image/webp media type", () => {
    const encoder = new InlineImageEncoder();
    const webpBuffer = Buffer.from("RIFF....WEBP");
    const result = encoder.encodeBuffer(webpBuffer, "image/webp");
    assert.equal(result.source.media_type, "image/webp");
  });

  it("detects media type from file extension when not provided", () => {
    const encoder = new InlineImageEncoder();
    const buf = Buffer.from("fake-image-data");
    const result = encoder.encodeFromPath("/path/to/photo.jpg", buf);
    assert.equal(result.source.media_type, "image/jpeg");
  });

  it("detects png from .png extension", () => {
    const encoder = new InlineImageEncoder();
    const buf = Buffer.from("fake-png");
    const result = encoder.encodeFromPath("/images/logo.png", buf);
    assert.equal(result.source.media_type, "image/png");
  });

  it("detects gif from .gif extension", () => {
    const encoder = new InlineImageEncoder();
    const buf = Buffer.from("fake-gif");
    const result = encoder.encodeFromPath("/images/anim.gif", buf);
    assert.equal(result.source.media_type, "image/gif");
  });

  it("detects webp from .webp extension", () => {
    const encoder = new InlineImageEncoder();
    const buf = Buffer.from("fake-webp");
    const result = encoder.encodeFromPath("/images/photo.webp", buf);
    assert.equal(result.source.media_type, "image/webp");
  });

  it("defaults to image/png for unknown extension", () => {
    const encoder = new InlineImageEncoder();
    const buf = Buffer.from("unknown");
    const result = encoder.encodeFromPath("/images/photo.bmp", buf);
    assert.equal(result.source.media_type, "image/png");
  });

  it("returns byte size of encoded image", () => {
    const encoder = new InlineImageEncoder();
    const buf = Buffer.from("hello");
    const result = encoder.encodeBuffer(buf, "image/png");
    assert.equal(result.byteSize, buf.length);
  });

  it("validates supported media types", () => {
    const encoder = new InlineImageEncoder();
    assert.equal(encoder.isSupported("image/png"), true);
    assert.equal(encoder.isSupported("image/jpeg"), true);
    assert.equal(encoder.isSupported("image/gif"), true);
    assert.equal(encoder.isSupported("image/webp"), true);
    assert.equal(encoder.isSupported("image/svg+xml"), false);
    assert.equal(encoder.isSupported("video/mp4"), false);
  });

  it("calculates approximate token cost", () => {
    const encoder = new InlineImageEncoder();
    const buf = Buffer.alloc(1000);
    const result = encoder.encodeBuffer(buf, "image/png");
    assert.ok(result.estimatedTokens > 0);
  });

  it("creates Claude API content block structure", () => {
    const encoder = new InlineImageEncoder();
    const buf = Buffer.from("test");
    const block = encoder.toContentBlock(buf, "image/png");
    assert.equal(block.type, "image");
    assert.ok("source" in block);
  });
});
