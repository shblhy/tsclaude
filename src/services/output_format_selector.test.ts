import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { OutputFormatSelector } from "./output_format_selector.js";

describe("OutputFormatSelector", () => {
  const s = new OutputFormatSelector();

  describe("selectFormat", () => {
    it("selects text for simple string output", () => {
      assert.equal(s.selectFormat("hello world"), "text");
    });

    it("selects json for object-like string", () => {
      assert.equal(s.selectFormat('{"key": "value"}'), "json");
    });

    it("selects json for array-like string", () => {
      assert.equal(s.selectFormat('[1, 2, 3]'), "json");
    });

    it("selects markdown for text with headers", () => {
      assert.equal(s.selectFormat("# Title\nsome text"), "markdown");
    });

    it("selects markdown for text with code fences", () => {
      assert.equal(s.selectFormat("```js\ncode\n```"), "markdown");
    });

    it("selects markdown for text with bullet points", () => {
      assert.equal(s.selectFormat("- item1\n- item2"), "markdown");
    });

    it("selects table for TSV-like content", () => {
      assert.equal(s.selectFormat("col1\tcol2\nval1\tval2"), "table");
    });

    it("selects text for empty string", () => {
      assert.equal(s.selectFormat(""), "text");
    });
  });

  describe("formatAsJson", () => {
    it("pretty-prints valid JSON string", () => {
      const result = s.formatAsJson('{"a":1}');
      assert.ok(result.includes("\n"));
      assert.ok(result.includes('"a"'));
    });

    it("returns error indicator for invalid JSON", () => {
      const result = s.formatAsJson("not json");
      assert.ok(result.includes("not json"));
    });
  });

  describe("truncateForDisplay", () => {
    it("returns original text if within limit", () => {
      assert.equal(s.truncateForDisplay("hello", 10), "hello");
    });

    it("truncates long text with ellipsis", () => {
      const result = s.truncateForDisplay("a".repeat(100), 20);
      assert.ok(result.length <= 23); // 20 + "..."
      assert.ok(result.endsWith("..."));
    });

    it("uses default limit of 1000 if not specified", () => {
      const short = "hello";
      assert.equal(s.truncateForDisplay(short), short);
    });
  });

  describe("formatForTerminal", () => {
    it("returns text as-is for text format", () => {
      assert.equal(s.formatForTerminal("hello", "text"), "hello");
    });

    it("pretty-prints json format", () => {
      const result = s.formatForTerminal('{"x":1}', "json");
      assert.ok(result.includes("\n"));
    });

    it("returns text as-is for markdown format", () => {
      const md = "# Title\ntext";
      assert.equal(s.formatForTerminal(md, "markdown"), md);
    });

    it("returns text as-is for table format", () => {
      const t = "a\tb\nc\td";
      assert.equal(s.formatForTerminal(t, "table"), t);
    });
  });

  describe("isStructured", () => {
    it("returns true for json", () => {
      assert.equal(s.isStructured("json"), true);
    });

    it("returns true for table", () => {
      assert.equal(s.isStructured("table"), true);
    });

    it("returns false for text", () => {
      assert.equal(s.isStructured("text"), false);
    });

    it("returns false for markdown", () => {
      assert.equal(s.isStructured("markdown"), false);
    });
  });
});
