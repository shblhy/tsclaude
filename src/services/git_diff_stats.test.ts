/**
 * TDD: GitDiffStats - Git 差异统计追踪
 *
 * 对应 Claude Code 的 gitDiff.ts / gitOperationTracking.ts
 * 解析 git diff --stat 输出，追踪会话中的文件变更统计
 */
import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { parseGitDiffStat, GitDiffStats } from "./git_diff_stats.ts";

describe("parseGitDiffStat", () => {
  it("parses standard line with files/insertions/deletions", () => {
    const result = parseGitDiffStat(" 3 files changed, 10 insertions(+), 5 deletions(-)");
    assert.equal(result.filesChanged, 3);
    assert.equal(result.insertions, 10);
    assert.equal(result.deletions, 5);
  });

  it("parses line with only insertions (no deletions)", () => {
    const result = parseGitDiffStat(" 1 file changed, 2 insertions(+)");
    assert.equal(result.filesChanged, 1);
    assert.equal(result.insertions, 2);
    assert.equal(result.deletions, 0);
  });

  it("parses line with only deletions (no insertions)", () => {
    const result = parseGitDiffStat(" 2 files changed, 3 deletions(-)");
    assert.equal(result.filesChanged, 2);
    assert.equal(result.insertions, 0);
    assert.equal(result.deletions, 3);
  });

  it("returns zeros for empty or non-matching line", () => {
    const result = parseGitDiffStat("");
    assert.equal(result.filesChanged, 0);
    assert.equal(result.insertions, 0);
    assert.equal(result.deletions, 0);
  });

  it("handles singular 'insertion' and 'deletion'", () => {
    const result = parseGitDiffStat(" 1 file changed, 1 insertion(+), 1 deletion(-)");
    assert.equal(result.insertions, 1);
    assert.equal(result.deletions, 1);
  });
});

describe("GitDiffStats", () => {
  describe("recordFileChange", () => {
    it("records a new file", () => {
      const stats = new GitDiffStats();
      stats.recordFileChange("src/foo.ts", 10, 2);
      assert.ok(stats.getChangedFiles().includes("src/foo.ts"));
    });

    it("accumulates stats for same file", () => {
      const stats = new GitDiffStats();
      stats.recordFileChange("src/foo.ts", 10, 2);
      stats.recordFileChange("src/foo.ts", 5, 1);
      const fileStat = stats.getFileStats("src/foo.ts")!;
      assert.equal(fileStat.insertions, 15);
      assert.equal(fileStat.deletions, 3);
    });
  });

  describe("getChangedFiles", () => {
    it("returns empty array initially", () => {
      const stats = new GitDiffStats();
      assert.deepEqual(stats.getChangedFiles(), []);
    });

    it("returns all recorded file paths", () => {
      const stats = new GitDiffStats();
      stats.recordFileChange("a.ts", 1, 0);
      stats.recordFileChange("b.ts", 2, 0);
      const files = stats.getChangedFiles();
      assert.ok(files.includes("a.ts"));
      assert.ok(files.includes("b.ts"));
      assert.equal(files.length, 2);
    });
  });

  describe("getFileStats", () => {
    it("returns undefined for unknown file", () => {
      const stats = new GitDiffStats();
      assert.equal(stats.getFileStats("unknown.ts"), undefined);
    });

    it("returns stats for known file", () => {
      const stats = new GitDiffStats();
      stats.recordFileChange("x.ts", 7, 3);
      const s = stats.getFileStats("x.ts")!;
      assert.equal(s.insertions, 7);
      assert.equal(s.deletions, 3);
    });
  });

  describe("getTotalInsertions / getTotalDeletions / getTotalChanges", () => {
    it("returns 0 for empty stats", () => {
      const stats = new GitDiffStats();
      assert.equal(stats.getTotalInsertions(), 0);
      assert.equal(stats.getTotalDeletions(), 0);
      assert.equal(stats.getTotalChanges(), 0);
    });

    it("sums insertions across files", () => {
      const stats = new GitDiffStats();
      stats.recordFileChange("a.ts", 5, 0);
      stats.recordFileChange("b.ts", 3, 0);
      assert.equal(stats.getTotalInsertions(), 8);
    });

    it("sums deletions across files", () => {
      const stats = new GitDiffStats();
      stats.recordFileChange("a.ts", 0, 4);
      stats.recordFileChange("b.ts", 0, 2);
      assert.equal(stats.getTotalDeletions(), 6);
    });

    it("getTotalChanges is insertions plus deletions", () => {
      const stats = new GitDiffStats();
      stats.recordFileChange("a.ts", 5, 3);
      assert.equal(stats.getTotalChanges(), 8);
    });
  });

  describe("formatSummary", () => {
    it("returns no-change string when empty", () => {
      const stats = new GitDiffStats();
      const s = stats.formatSummary();
      assert.ok(s.length > 0);
      assert.ok(s.includes("无") || s.includes("no") || s.includes("0"));
    });

    it("includes file count", () => {
      const stats = new GitDiffStats();
      stats.recordFileChange("a.ts", 5, 2);
      const s = stats.formatSummary();
      assert.ok(s.includes("1"));
    });

    it("includes insertions with + prefix", () => {
      const stats = new GitDiffStats();
      stats.recordFileChange("a.ts", 5, 0);
      const s = stats.formatSummary();
      assert.ok(s.includes("+5"));
    });

    it("includes deletions with - prefix", () => {
      const stats = new GitDiffStats();
      stats.recordFileChange("a.ts", 0, 3);
      const s = stats.formatSummary();
      assert.ok(s.includes("-3"));
    });
  });

  describe("reset", () => {
    it("clears all stats", () => {
      const stats = new GitDiffStats();
      stats.recordFileChange("a.ts", 5, 2);
      stats.reset();
      assert.deepEqual(stats.getChangedFiles(), []);
      assert.equal(stats.getTotalChanges(), 0);
    });
  });
});
