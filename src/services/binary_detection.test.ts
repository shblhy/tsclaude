import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { BinaryDetection } from "./binary_detection.ts";

describe("BinaryDetection", () => {
  it("detects null bytes as binary", () => {
    const d = new BinaryDetection();
    const buf = Buffer.from([0x48, 0x65, 0x6c, 0x00, 0x6c, 0x6f]);
    assert.equal(d.isBinaryBuffer(buf), true);
  });

  it("pure text buffer is not binary", () => {
    const d = new BinaryDetection();
    const buf = Buffer.from("Hello, world!\nThis is text.");
    assert.equal(d.isBinaryBuffer(buf), false);
  });

  it("detects binary by high ratio of non-text bytes", () => {
    const d = new BinaryDetection();
    // mostly non-printable bytes
    const buf = Buffer.from([0x01, 0x02, 0x03, 0x04, 0x05, 0x06, 0x07, 0x08]);
    assert.equal(d.isBinaryBuffer(buf), true);
  });

  it("returns false for empty buffer", () => {
    const d = new BinaryDetection();
    assert.equal(d.isBinaryBuffer(Buffer.alloc(0)), false);
  });

  it("detects binary file extension", () => {
    const d = new BinaryDetection();
    assert.equal(d.isBinaryExtension(".png"), true);
    assert.equal(d.isBinaryExtension(".jpg"), true);
    assert.equal(d.isBinaryExtension(".exe"), true);
    assert.equal(d.isBinaryExtension(".pdf"), true);
    assert.equal(d.isBinaryExtension(".zip"), true);
  });

  it("text file extensions are not binary", () => {
    const d = new BinaryDetection();
    assert.equal(d.isBinaryExtension(".ts"), false);
    assert.equal(d.isBinaryExtension(".js"), false);
    assert.equal(d.isBinaryExtension(".txt"), false);
    assert.equal(d.isBinaryExtension(".md"), false);
  });

  it("isBinaryExtension handles uppercase extensions", () => {
    const d = new BinaryDetection();
    assert.equal(d.isBinaryExtension(".PNG"), true);
  });

  it("isBinaryPath returns true for path with binary extension", () => {
    const d = new BinaryDetection();
    assert.equal(d.isBinaryPath("/some/dir/image.png"), true);
    assert.equal(d.isBinaryPath("/some/dir/script.ts"), false);
  });

  it("isBinaryPath returns false for path with no extension", () => {
    const d = new BinaryDetection();
    assert.equal(d.isBinaryPath("/usr/bin/sh"), false);
  });

  it("detects UTF-8 BOM as text", () => {
    const d = new BinaryDetection();
    const buf = Buffer.from([0xEF, 0xBB, 0xBF, 0x48, 0x65, 0x6C, 0x6C, 0x6F]);
    assert.equal(d.isBinaryBuffer(buf), false);
  });

  it("detectFromContent uses buffer analysis when extension unknown", () => {
    const d = new BinaryDetection();
    const textBuf = Buffer.from("plain text content");
    assert.equal(d.detectFromContent("unknown_file", textBuf), false);
    const binaryBuf = Buffer.from([0x00, 0x01, 0x02]);
    assert.equal(d.detectFromContent("unknown_file", binaryBuf), true);
  });
});
