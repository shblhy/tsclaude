import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { CommandHistoryManager } from "./command_history_manager.js";

describe("CommandHistoryManager", () => {
  it("初始状态历史为空", () => {
    const mgr = new CommandHistoryManager(10);
    assert.deepEqual(mgr.getAll(), []);
    assert.equal(mgr.size(), 0);
  });

  it("push 后可以获取最新命令", () => {
    const mgr = new CommandHistoryManager(10);
    mgr.push("ls -la");
    mgr.push("git status");
    assert.equal(mgr.getLast(), "git status");
  });

  it("超过容量时自动移除最旧记录", () => {
    const mgr = new CommandHistoryManager(3);
    mgr.push("cmd1");
    mgr.push("cmd2");
    mgr.push("cmd3");
    mgr.push("cmd4");
    assert.equal(mgr.size(), 3);
    assert.deepEqual(mgr.getAll(), ["cmd2", "cmd3", "cmd4"]);
  });

  it("navigateUp 向前导航历史", () => {
    const mgr = new CommandHistoryManager(10);
    mgr.push("a");
    mgr.push("b");
    mgr.push("c");
    assert.equal(mgr.navigateUp(), "c");
    assert.equal(mgr.navigateUp(), "b");
    assert.equal(mgr.navigateUp(), "a");
  });

  it("navigateUp 到头部后保持在第一条", () => {
    const mgr = new CommandHistoryManager(10);
    mgr.push("only");
    mgr.navigateUp();
    assert.equal(mgr.navigateUp(), "only");
  });

  it("navigateDown 向后导航历史", () => {
    const mgr = new CommandHistoryManager(10);
    mgr.push("x");
    mgr.push("y");
    mgr.navigateUp();
    mgr.navigateUp();
    assert.equal(mgr.navigateDown(), "y");
  });

  it("navigateDown 到末尾返回 undefined", () => {
    const mgr = new CommandHistoryManager(10);
    mgr.push("x");
    mgr.navigateUp();
    mgr.navigateDown();
    assert.equal(mgr.navigateDown(), undefined);
  });

  it("push 后重置导航位置", () => {
    const mgr = new CommandHistoryManager(10);
    mgr.push("a");
    mgr.push("b");
    mgr.navigateUp();
    mgr.push("c");
    // 新 push 后重置，再次 navigateUp 从最新开始
    assert.equal(mgr.navigateUp(), "c");
  });

  it("search 返回匹配的历史命令", () => {
    const mgr = new CommandHistoryManager(10);
    mgr.push("git add .");
    mgr.push("git commit -m 'fix'");
    mgr.push("npm test");
    mgr.push("git push");
    const results = mgr.search("git");
    assert.deepEqual(results, ["git add .", "git commit -m 'fix'", "git push"]);
  });

  it("clear 清空历史", () => {
    const mgr = new CommandHistoryManager(10);
    mgr.push("a");
    mgr.push("b");
    mgr.clear();
    assert.equal(mgr.size(), 0);
    assert.deepEqual(mgr.getAll(), []);
  });
});
