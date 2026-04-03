import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { TokenStreamParser } from "./token_stream_parser.js";

describe("TokenStreamParser", () => {
  it("feeds tokens and accumulates text", () => {
    const parser = new TokenStreamParser();
    parser.feed("Hello");
    parser.feed(", ");
    parser.feed("world");
    assert.equal(parser.text, "Hello, world");
  });

  it("detects code block start and end", () => {
    const parser = new TokenStreamParser();
    parser.feed("```");
    assert.equal(parser.inCodeBlock, true);
    parser.feed("\ncode here\n```");
    assert.equal(parser.inCodeBlock, false);
  });

  it("detectsLanguage from code block opener", () => {
    const parser = new TokenStreamParser();
    parser.feed("```typescript\n");
    assert.equal(parser.currentLanguage, "typescript");
  });

  it("codeBlockCount increments per completed block", () => {
    const parser = new TokenStreamParser();
    parser.feed("```\nfoo\n```");
    assert.equal(parser.codeBlockCount, 1);
    parser.feed(" more text ");
    parser.feed("```\nbar\n```");
    assert.equal(parser.codeBlockCount, 2);
  });

  it("sentences splits on sentence terminators", () => {
    const parser = new TokenStreamParser();
    parser.feed("First sentence. Second sentence! Third?");
    assert.equal(parser.sentences.length, 3);
  });

  it("wordCount counts whitespace-separated tokens", () => {
    const parser = new TokenStreamParser();
    parser.feed("one two three");
    assert.equal(parser.wordCount, 3);
  });

  it("lastN returns the last N fed tokens", () => {
    const parser = new TokenStreamParser();
    parser.feed("a");
    parser.feed("b");
    parser.feed("c");
    assert.deepEqual(parser.lastN(2), ["b", "c"]);
  });

  it("reset clears all state", () => {
    const parser = new TokenStreamParser();
    parser.feed("```\ncode\n```");
    parser.reset();
    assert.equal(parser.text, "");
    assert.equal(parser.codeBlockCount, 0);
    assert.equal(parser.inCodeBlock, false);
  });

  it("tokenCount tracks total tokens fed", () => {
    const parser = new TokenStreamParser();
    parser.feed("x");
    parser.feed("y");
    parser.feed("z");
    assert.equal(parser.tokenCount, 3);
  });

  it("onCodeBlock callback fires with language and content on close", () => {
    const parser = new TokenStreamParser();
    const blocks: { lang: string; content: string }[] = [];
    parser.onCodeBlock((lang, content) => blocks.push({ lang, content }));
    parser.feed("```ts\nhello\n```");
    assert.equal(blocks.length, 1);
    assert.equal(blocks[0].lang, "ts");
    assert.ok(blocks[0].content.includes("hello"));
  });
});
