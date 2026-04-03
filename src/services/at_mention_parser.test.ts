import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { AtMentionParser } from "./at_mention_parser.ts";

describe("AtMentionParser", () => {
  it("extracts single @file mention from text", () => {
    const parser = new AtMentionParser();
    const mentions = parser.extract("Look at @src/main.ts for details");
    assert.equal(mentions.length, 1);
    assert.equal(mentions[0].path, "src/main.ts");
    assert.equal(mentions[0].raw, "@src/main.ts");
  });

  it("extracts multiple @file mentions", () => {
    const parser = new AtMentionParser();
    const mentions = parser.extract("Compare @foo.ts and @bar.ts");
    assert.equal(mentions.length, 2);
    assert.equal(mentions[0].path, "foo.ts");
    assert.equal(mentions[1].path, "bar.ts");
  });

  it("returns empty array when no mentions", () => {
    const parser = new AtMentionParser();
    const mentions = parser.extract("no mentions here");
    assert.deepEqual(mentions, []);
  });

  it("extracts mention with directory path", () => {
    const parser = new AtMentionParser();
    const mentions = parser.extract("Read @src/services/api_client.ts");
    assert.equal(mentions[0].path, "src/services/api_client.ts");
  });

  it("records start index of each mention", () => {
    const parser = new AtMentionParser();
    const text = "fix @file.ts now";
    const mentions = parser.extract(text);
    assert.equal(mentions[0].startIndex, 4);
  });

  it("records end index of each mention", () => {
    const parser = new AtMentionParser();
    const text = "fix @file.ts now";
    const mentions = parser.extract(text);
    assert.equal(mentions[0].endIndex, 12); // @file.ts = indices 4..11, endIndex exclusive = 12
  });

  it("replaces mentions with provided content map", () => {
    const parser = new AtMentionParser();
    const text = "Read @foo.ts please";
    const result = parser.replace(text, { "foo.ts": "// file content" });
    assert.ok(result.includes("// file content"));
    assert.ok(!result.includes("@foo.ts"));
  });

  it("wraps replaced content in code fence with path label", () => {
    const parser = new AtMentionParser();
    const text = "See @utils.ts";
    const result = parser.replace(text, { "utils.ts": "export const x = 1;" });
    assert.ok(result.includes("```"));
    assert.ok(result.includes("utils.ts"));
  });

  it("leaves mention unchanged when path not in content map", () => {
    const parser = new AtMentionParser();
    const text = "Read @missing.ts";
    const result = parser.replace(text, {});
    assert.ok(result.includes("@missing.ts"));
  });

  it("handles @mention with absolute path", () => {
    const parser = new AtMentionParser();
    const mentions = parser.extract("Check @/absolute/path/file.ts");
    assert.equal(mentions[0].path, "/absolute/path/file.ts");
  });

  it("ignores email-like @ signs", () => {
    const parser = new AtMentionParser();
    const mentions = parser.extract("email me at user@example.com");
    assert.equal(mentions.length, 0);
  });

  it("de-duplicates repeated mentions of same file", () => {
    const parser = new AtMentionParser();
    const mentions = parser.extract("@foo.ts and again @foo.ts");
    const unique = parser.uniquePaths(mentions);
    assert.equal(unique.length, 1);
  });

  it("counts total mention count including duplicates", () => {
    const parser = new AtMentionParser();
    const mentions = parser.extract("@a.ts @b.ts @a.ts");
    assert.equal(mentions.length, 3);
  });
});
