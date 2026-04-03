import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { WorkspaceGitStatusMonitor } from "./workspace_git_status_monitor.js";

describe("WorkspaceGitStatusMonitor", () => {
  it("starts with no cached status", () => {
    const monitor = new WorkspaceGitStatusMonitor();
    assert.equal(monitor.hasCachedStatus, false);
  });

  it("ingestStatus stores git status lines", () => {
    const monitor = new WorkspaceGitStatusMonitor();
    monitor.ingestStatus(["M  src/foo.ts", "?? src/bar.ts"]);
    assert.equal(monitor.hasCachedStatus, true);
  });

  it("modifiedFiles returns M-prefixed files", () => {
    const monitor = new WorkspaceGitStatusMonitor();
    monitor.ingestStatus(["M  src/foo.ts", "A  src/new.ts", "?? untracked.ts"]);
    assert.deepEqual(monitor.modifiedFiles, ["src/foo.ts"]);
  });

  it("untrackedFiles returns ??-prefixed files", () => {
    const monitor = new WorkspaceGitStatusMonitor();
    monitor.ingestStatus(["?? a.ts", "?? b.ts", "M  c.ts"]);
    assert.deepEqual(monitor.untrackedFiles, ["a.ts", "b.ts"]);
  });

  it("addedFiles returns A-prefixed files", () => {
    const monitor = new WorkspaceGitStatusMonitor();
    monitor.ingestStatus(["A  staged.ts", "M  modified.ts"]);
    assert.deepEqual(monitor.addedFiles, ["staged.ts"]);
  });

  it("deletedFiles returns D-prefixed files", () => {
    const monitor = new WorkspaceGitStatusMonitor();
    monitor.ingestStatus(["D  removed.ts"]);
    assert.deepEqual(monitor.deletedFiles, ["removed.ts"]);
  });

  it("isDirty returns true when there are changes", () => {
    const monitor = new WorkspaceGitStatusMonitor();
    monitor.ingestStatus(["M  dirty.ts"]);
    assert.equal(monitor.isDirty, true);
  });

  it("isDirty returns false for clean working tree", () => {
    const monitor = new WorkspaceGitStatusMonitor();
    monitor.ingestStatus([]);
    assert.equal(monitor.isDirty, false);
  });

  it("totalChanges sums all changed files", () => {
    const monitor = new WorkspaceGitStatusMonitor();
    monitor.ingestStatus(["M  a.ts", "A  b.ts", "D  c.ts", "?? d.ts"]);
    assert.equal(monitor.totalChanges, 4);
  });

  it("clear removes cached status", () => {
    const monitor = new WorkspaceGitStatusMonitor();
    monitor.ingestStatus(["M  x.ts"]);
    monitor.clear();
    assert.equal(monitor.hasCachedStatus, false);
    assert.equal(monitor.totalChanges, 0);
  });

  it("hasFile returns true when file appears in status", () => {
    const monitor = new WorkspaceGitStatusMonitor();
    monitor.ingestStatus(["M  src/main.ts"]);
    assert.equal(monitor.hasFile("src/main.ts"), true);
    assert.equal(monitor.hasFile("src/other.ts"), false);
  });
});
