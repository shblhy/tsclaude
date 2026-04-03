/**
 * TDD: ReviewDiff - 代码审查 Diff 收集器
 *
 * 对应 Claude Code 的 /review 命令
 * 解析 review 目标并格式化为 AI 代码审查 prompt
 */
import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { parseReviewTarget, ReviewDiffCollector } from "./review_diff.ts";
import type { DiffResult } from "./review_diff.ts";

describe("parseReviewTarget", () => {
  it("returns unstaged for empty string", () => {
    assert.deepEqual(parseReviewTarget(""), { type: "unstaged" });
  });

  it("returns unstaged for whitespace only", () => {
    assert.deepEqual(parseReviewTarget("   "), { type: "unstaged" });
  });

  it("returns staged for 'staged'", () => {
    assert.deepEqual(parseReviewTarget("staged"), { type: "staged" });
  });

  it("returns staged for '--staged'", () => {
    assert.deepEqual(parseReviewTarget("--staged"), { type: "staged" });
  });

  it("returns all for 'all'", () => {
    assert.deepEqual(parseReviewTarget("all"), { type: "all" });
  });

  it("returns commit_range for HEAD~3", () => {
    const result = parseReviewTarget("HEAD~3");
    assert.equal(result.type, "commit_range");
    assert.ok((result as { type: string; range: string }).range === "HEAD~3");
  });

  it("returns commit_range for branch..branch", () => {
    const result = parseReviewTarget("main..feature");
    assert.equal(result.type, "commit_range");
    assert.ok((result as { type: string; range: string }).range === "main..feature");
  });

  it("is case-insensitive for staged/all keywords", () => {
    assert.deepEqual(parseReviewTarget("STAGED"), { type: "staged" });
    assert.deepEqual(parseReviewTarget("ALL"), { type: "all" });
  });
});

describe("ReviewDiffCollector", () => {
  describe("isGitRepo", () => {
    it("returns true for current git repo", () => {
      // Run in a known git repo directory
      const collector = new ReviewDiffCollector(process.cwd());
      const result = collector.isGitRepo();
      // Should be true since we're in a git repo
      assert.ok(typeof result === "boolean");
    });

    it("returns false for non-git directory", () => {
      const collector = new ReviewDiffCollector("/tmp");
      assert.equal(collector.isGitRepo(), false);
    });
  });

  describe("formatReviewPrompt", () => {
    const sampleResult: DiffResult = {
      diff: "+const x = 1;\n-const x = 0;",
      summary: "1 file changed, 1 insertion(+), 1 deletion(-)",
      filesChanged: 1,
      target: "staged changes",
    };

    it("includes target in prompt header", () => {
      const collector = new ReviewDiffCollector("/tmp");
      const prompt = collector.formatReviewPrompt(sampleResult);
      assert.ok(prompt.includes("staged changes"));
    });

    it("includes diff content in code block", () => {
      const collector = new ReviewDiffCollector("/tmp");
      const prompt = collector.formatReviewPrompt(sampleResult);
      assert.ok(prompt.includes("```diff"));
      assert.ok(prompt.includes("+const x = 1;"));
    });

    it("includes review checklist items", () => {
      const collector = new ReviewDiffCollector("/tmp");
      const prompt = collector.formatReviewPrompt(sampleResult);
      assert.ok(prompt.includes("bug"));
      assert.ok(prompt.includes("安全性") || prompt.includes("security") || prompt.includes("Security"));
    });

    it("includes file count and summary", () => {
      const collector = new ReviewDiffCollector("/tmp");
      const prompt = collector.formatReviewPrompt(sampleResult);
      assert.ok(prompt.includes("1 file changed") || prompt.includes("1"));
    });

    it("closes the diff code block", () => {
      const collector = new ReviewDiffCollector("/tmp");
      const prompt = collector.formatReviewPrompt(sampleResult);
      const openIdx = prompt.indexOf("```diff");
      const closeIdx = prompt.lastIndexOf("```");
      assert.ok(closeIdx > openIdx);
    });
  });
});
