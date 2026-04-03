import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { ToolResultImageExtractor } from "./tool_result_image_extractor.ts";

describe("ToolResultImageExtractor", () => {
  it("extracts image block from tool result content array", () => {
    const extractor = new ToolResultImageExtractor();
    const toolResult = {
      type: "tool_result",
      content: [
        { type: "text", text: "Here is the screenshot:" },
        { type: "image", source: { type: "base64", media_type: "image/png", data: "abc123" } },
      ],
    };
    const images = extractor.extract(toolResult);
    assert.equal(images.length, 1);
    assert.equal(images[0].source.media_type, "image/png");
  });

  it("returns empty array when no images in result", () => {
    const extractor = new ToolResultImageExtractor();
    const toolResult = {
      type: "tool_result",
      content: [{ type: "text", text: "no images here" }],
    };
    assert.deepEqual(extractor.extract(toolResult), []);
  });

  it("extracts multiple images from content", () => {
    const extractor = new ToolResultImageExtractor();
    const toolResult = {
      type: "tool_result",
      content: [
        { type: "image", source: { type: "base64", media_type: "image/png", data: "img1" } },
        { type: "text", text: "middle" },
        { type: "image", source: { type: "base64", media_type: "image/jpeg", data: "img2" } },
      ],
    };
    const images = extractor.extract(toolResult);
    assert.equal(images.length, 2);
  });

  it("handles string content (no images)", () => {
    const extractor = new ToolResultImageExtractor();
    const toolResult = { type: "tool_result", content: "plain text result" };
    assert.deepEqual(extractor.extract(toolResult), []);
  });

  it("handles missing content field", () => {
    const extractor = new ToolResultImageExtractor();
    assert.deepEqual(extractor.extract({}), []);
  });

  it("hasImages returns true when images present", () => {
    const extractor = new ToolResultImageExtractor();
    const toolResult = {
      type: "tool_result",
      content: [
        { type: "image", source: { type: "base64", media_type: "image/png", data: "x" } },
      ],
    };
    assert.equal(extractor.hasImages(toolResult), true);
  });

  it("hasImages returns false when no images", () => {
    const extractor = new ToolResultImageExtractor();
    const toolResult = { type: "tool_result", content: [{ type: "text", text: "hi" }] };
    assert.equal(extractor.hasImages(toolResult), false);
  });

  it("imageCount returns correct count", () => {
    const extractor = new ToolResultImageExtractor();
    const toolResult = {
      type: "tool_result",
      content: [
        { type: "image", source: { type: "base64", media_type: "image/png", data: "a" } },
        { type: "image", source: { type: "base64", media_type: "image/png", data: "b" } },
      ],
    };
    assert.equal(extractor.imageCount(toolResult), 2);
  });

  it("stripImages removes image blocks and returns text-only content", () => {
    const extractor = new ToolResultImageExtractor();
    const toolResult = {
      type: "tool_result",
      content: [
        { type: "text", text: "Before" },
        { type: "image", source: { type: "base64", media_type: "image/png", data: "img" } },
        { type: "text", text: "After" },
      ],
    };
    const stripped = extractor.stripImages(toolResult);
    assert.ok(Array.isArray(stripped.content));
    assert.equal((stripped.content as unknown[]).length, 2);
    assert.equal((stripped.content as Array<{ type: string }>).every((b) => b.type !== "image"), true);
  });

  it("totalImageBytes sums base64-decoded byte sizes", () => {
    const extractor = new ToolResultImageExtractor();
    const data = Buffer.from("hello").toString("base64");
    const toolResult = {
      type: "tool_result",
      content: [
        { type: "image", source: { type: "base64", media_type: "image/png", data } },
      ],
    };
    assert.equal(extractor.totalImageBytes(toolResult), 5);
  });
});
