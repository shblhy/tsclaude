import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { CodeBlockLanguageDetector } from "./code_block_language_detector.ts";

describe("CodeBlockLanguageDetector", () => {
  it("detects language from markdown fenced code block with label", () => {
    const d = new CodeBlockLanguageDetector();
    const result = d.detect("```typescript\nconst x = 1;\n```");
    assert.equal(result, "typescript");
  });

  it("detects js fenced block", () => {
    const d = new CodeBlockLanguageDetector();
    assert.equal(d.detect("```js\nconsole.log('hi')\n```"), "js");
  });

  it("returns null for fenced block without language label", () => {
    const d = new CodeBlockLanguageDetector();
    assert.equal(d.detect("```\nsome code\n```"), null);
  });

  it("detects python by keywords heuristic", () => {
    const d = new CodeBlockLanguageDetector();
    const code = "def hello():\n    print('world')";
    assert.equal(d.detectByHeuristic(code), "python");
  });

  it("detects javascript by keywords heuristic", () => {
    const d = new CodeBlockLanguageDetector();
    const code = "const foo = () => { return 42; };";
    assert.equal(d.detectByHeuristic(code), "javascript");
  });

  it("detects typescript by type annotation heuristic", () => {
    const d = new CodeBlockLanguageDetector();
    const code = "function greet(name: string): void { console.log(name); }";
    assert.equal(d.detectByHeuristic(code), "typescript");
  });

  it("detects bash by shebang heuristic", () => {
    const d = new CodeBlockLanguageDetector();
    const code = "#!/bin/bash\necho hello";
    assert.equal(d.detectByHeuristic(code), "bash");
  });

  it("detects json by structure heuristic", () => {
    const d = new CodeBlockLanguageDetector();
    const code = '{ "key": "value", "num": 42 }';
    assert.equal(d.detectByHeuristic(code), "json");
  });

  it("returns null for unrecognized code", () => {
    const d = new CodeBlockLanguageDetector();
    assert.equal(d.detectByHeuristic("some random plain text here"), null);
  });

  it("extractAll returns all code blocks with detected language", () => {
    const d = new CodeBlockLanguageDetector();
    const text = "Here:\n```python\nprint('hi')\n```\nAnd:\n```js\nconsole.log()\n```";
    const blocks = d.extractAll(text);
    assert.equal(blocks.length, 2);
    assert.equal(blocks[0].language, "python");
    assert.equal(blocks[1].language, "js");
  });

  it("extractAll fills language with heuristic when no label", () => {
    const d = new CodeBlockLanguageDetector();
    const text = "```\ndef foo():\n    pass\n```";
    const blocks = d.extractAll(text);
    assert.equal(blocks.length, 1);
    assert.equal(blocks[0].language, "python");
  });

  it("blockCount returns number of code blocks found", () => {
    const d = new CodeBlockLanguageDetector();
    const text = "```py\ncode\n```\n```js\ncode\n```";
    assert.equal(d.blockCount(text), 2);
  });
});
