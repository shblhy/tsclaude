import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { FileEncodingDetector } from "./file_encoding_detector.js";

describe("FileEncodingDetector", () => {
  const d = new FileEncodingDetector();

  describe("detectFromBom", () => {
    it("detects UTF-8 BOM", () => {
      const buf = Buffer.from([0xef, 0xbb, 0xbf, 0x68, 0x65, 0x6c, 0x6c, 0x6f]);
      assert.equal(d.detectFromBom(buf), "utf-8-bom");
    });

    it("detects UTF-16 LE BOM", () => {
      const buf = Buffer.from([0xff, 0xfe, 0x68, 0x00]);
      assert.equal(d.detectFromBom(buf), "utf-16-le");
    });

    it("detects UTF-16 BE BOM", () => {
      const buf = Buffer.from([0xfe, 0xff, 0x00, 0x68]);
      assert.equal(d.detectFromBom(buf), "utf-16-be");
    });

    it("returns null when no BOM", () => {
      const buf = Buffer.from("hello world");
      assert.equal(d.detectFromBom(buf), null);
    });

    it("returns null for empty buffer", () => {
      assert.equal(d.detectFromBom(Buffer.alloc(0)), null);
    });
  });

  describe("isLikelyBinary", () => {
    it("detects binary content with null bytes", () => {
      const buf = Buffer.from([0x00, 0x01, 0x02, 0x03]);
      assert.equal(d.isLikelyBinary(buf), true);
    });

    it("returns false for plain text", () => {
      const buf = Buffer.from("hello world\nthis is text\n");
      assert.equal(d.isLikelyBinary(buf), false);
    });

    it("returns false for empty buffer", () => {
      assert.equal(d.isLikelyBinary(Buffer.alloc(0)), false);
    });

    it("detects binary when high non-printable ratio", () => {
      // 50% non-printable bytes (above threshold)
      const bytes = [];
      for (let i = 0; i < 100; i++) {
        bytes.push(i < 50 ? 0x01 : 0x41); // 0x01 non-printable, 0x41 'A'
      }
      assert.equal(d.isLikelyBinary(Buffer.from(bytes)), true);
    });
  });

  describe("detect", () => {
    it("returns utf-8-bom for BOM-prefixed UTF-8", () => {
      const buf = Buffer.from([0xef, 0xbb, 0xbf, ...Buffer.from("hello")]);
      assert.equal(d.detect(buf), "utf-8-bom");
    });

    it("returns binary for binary content", () => {
      const buf = Buffer.from([0x00, 0x01, 0x02, 0x03, 0x04]);
      assert.equal(d.detect(buf), "binary");
    });

    it("returns utf-8 for valid ASCII text", () => {
      const buf = Buffer.from("hello world\n");
      assert.equal(d.detect(buf), "utf-8");
    });

    it("returns utf-8 for valid UTF-8 multibyte text", () => {
      const buf = Buffer.from("hello 世界\n");
      assert.equal(d.detect(buf), "utf-8");
    });

    it("returns latin-1 for ISO-8859-1 like content", () => {
      // bytes 0x80-0xff that are not valid UTF-8 sequences
      const buf = Buffer.from([0x68, 0x65, 0x6c, 0x6c, 0x6f, 0x80, 0x90, 0xa0]);
      assert.equal(d.detect(buf), "latin-1");
    });
  });

  describe("isValidUtf8", () => {
    it("returns true for valid ASCII", () => {
      assert.equal(d.isValidUtf8(Buffer.from("hello")), true);
    });

    it("returns true for valid multibyte UTF-8", () => {
      assert.equal(d.isValidUtf8(Buffer.from("你好")), true);
    });

    it("returns false for invalid UTF-8 sequence", () => {
      // 0x80 alone is not valid UTF-8
      assert.equal(d.isValidUtf8(Buffer.from([0x80])), false);
    });

    it("returns true for empty buffer", () => {
      assert.equal(d.isValidUtf8(Buffer.alloc(0)), true);
    });
  });

  describe("getEncodingLabel", () => {
    it("maps utf-8 to UTF-8", () => {
      assert.equal(d.getEncodingLabel("utf-8"), "UTF-8");
    });

    it("maps utf-8-bom to UTF-8 with BOM", () => {
      assert.equal(d.getEncodingLabel("utf-8-bom"), "UTF-8 with BOM");
    });

    it("maps utf-16-le to UTF-16 LE", () => {
      assert.equal(d.getEncodingLabel("utf-16-le"), "UTF-16 LE");
    });

    it("maps utf-16-be to UTF-16 BE", () => {
      assert.equal(d.getEncodingLabel("utf-16-be"), "UTF-16 BE");
    });

    it("maps latin-1 to ISO-8859-1", () => {
      assert.equal(d.getEncodingLabel("latin-1"), "ISO-8859-1");
    });

    it("maps binary to Binary", () => {
      assert.equal(d.getEncodingLabel("binary"), "Binary");
    });
  });
});
