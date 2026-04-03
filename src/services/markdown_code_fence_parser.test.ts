import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { MarkdownCodeFenceParser } from "./markdown_code_fence_parser.js";

describe("MarkdownCodeFenceParser", () => {
  const p = new MarkdownCodeFenceParser();

  describe("extractBlocks", () => {
    it("extracts single code block", () => {
      const md = "# Title\n\n```js\nconsole.log('hi');\n```\n";
      const blocks = p.extractBlocks(md);
      assert.equal(blocks.length, 1);
      assert.equal(blocks[0].language, "js");
      assert.equal(blocks[0].code.trim(), "console.log('hi');");
    });

    it("extracts multiple code blocks", () => {
      const md = "```python\nprint(1)\n```\n\ntext\n\n```bash\nls\n```";
      const blocks = p.extractBlocks(md);
      assert.equal(blocks.length, 2);
      assert.equal(blocks[0].language, "python");
      assert.equal(blocks[1].language, "bash");
    });

    it("returns empty array for no code blocks", () => {
      assert.deepEqual(p.extractBlocks("just plain text"), []);
    });

    it("handles block without language tag", () => {
      const md = "```\nsome code\n```";
      const blocks = p.extractBlocks(md);
      assert.equal(blocks.length, 1);
      assert.equal(blocks[0].language, "");
    });

    it("handles tilde fence blocks", () => {
      const md = "~~~typescript\nconst x = 1;\n~~~";
      const blocks = p.extractBlocks(md);
      assert.equal(blocks.length, 1);
      assert.equal(blocks[0].language, "typescript");
    });

    it("preserves code content exactly", () => {
      const code = "function foo() {\n  return 42;\n}";
      const md = `\`\`\`js\n${code}\n\`\`\``;
      const blocks = p.extractBlocks(md);
      assert.equal(blocks[0].code, code);
    });

    it("captures start and end line numbers", () => {
      const md = "line1\n```js\ncode\n```\nline5";
      const blocks = p.extractBlocks(md);
      assert.equal(blocks[0].startLine, 2);
      assert.equal(blocks[0].endLine, 4);
    });
  });

  describe("extractByLanguage", () => {
    it("returns only blocks matching language", () => {
      const md = "```js\nvar x=1;\n```\n```python\nprint()\n```\n```js\nvar y=2;\n```";
      const blocks = p.extractByLanguage(md, "js");
      assert.equal(blocks.length, 2);
    });

    it("returns empty for no match", () => {
      const md = "```python\nprint()\n```";
      assert.deepEqual(p.extractByLanguage(md, "ruby"), []);
    });

    it("is case-insensitive for language", () => {
      const md = "```TypeScript\nconst x = 1;\n```";
      const blocks = p.extractByLanguage(md, "typescript");
      assert.equal(blocks.length, 1);
    });
  });

  describe("hasCodeBlock", () => {
    it("returns true when code block present", () => {
      assert.equal(p.hasCodeBlock("```js\ncode\n```"), true);
    });

    it("returns false when no code block", () => {
      assert.equal(p.hasCodeBlock("just text"), false);
    });
  });

  describe("countBlocks", () => {
    it("returns 0 for no blocks", () => {
      assert.equal(p.countBlocks("plain text"), 0);
    });

    it("counts multiple blocks", () => {
      const md = "```a\n1\n```\n```b\n2\n```\n```c\n3\n```";
      assert.equal(p.countBlocks(md), 3);
    });
  });

  describe("stripCodeBlocks", () => {
    it("removes code blocks from markdown", () => {
      const md = "before\n```js\ncode\n```\nafter";
      const result = p.stripCodeBlocks(md);
      assert.ok(!result.includes("```"));
      assert.ok(result.includes("before"));
      assert.ok(result.includes("after"));
    });

    it("returns text unchanged if no code blocks", () => {
      assert.equal(p.stripCodeBlocks("plain text"), "plain text");
    });
  });
});
