import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { ConfigDiffer, ConfigDiff } from "./config_differ.js";

describe("ConfigDiffer", () => {
  it("两个相同配置无差异", () => {
    const differ = new ConfigDiffer();
    const diff = differ.diff({ a: 1, b: "hello" }, { a: 1, b: "hello" });
    assert.equal(diff.added.length, 0);
    assert.equal(diff.removed.length, 0);
    assert.equal(diff.changed.length, 0);
    assert.equal(diff.hasChanges(), false);
  });

  it("检测新增字段", () => {
    const differ = new ConfigDiffer();
    const diff = differ.diff({ a: 1 }, { a: 1, b: 2 });
    assert.equal(diff.added.length, 1);
    assert.equal(diff.added[0].path, "b");
    assert.equal(diff.added[0].newValue, 2);
  });

  it("检测删除字段", () => {
    const differ = new ConfigDiffer();
    const diff = differ.diff({ a: 1, b: 2 }, { a: 1 });
    assert.equal(diff.removed.length, 1);
    assert.equal(diff.removed[0].path, "b");
    assert.equal(diff.removed[0].oldValue, 2);
  });

  it("检测修改字段", () => {
    const differ = new ConfigDiffer();
    const diff = differ.diff({ x: "old" }, { x: "new" });
    assert.equal(diff.changed.length, 1);
    assert.equal(diff.changed[0].path, "x");
    assert.equal(diff.changed[0].oldValue, "old");
    assert.equal(diff.changed[0].newValue, "new");
  });

  it("检测嵌套对象的差异", () => {
    const differ = new ConfigDiffer();
    const diff = differ.diff(
      { server: { host: "localhost", port: 3000 } },
      { server: { host: "0.0.0.0", port: 3000 } }
    );
    assert.equal(diff.changed.length, 1);
    assert.equal(diff.changed[0].path, "server.host");
  });

  it("检测嵌套对象新增字段", () => {
    const differ = new ConfigDiffer();
    const diff = differ.diff(
      { db: { host: "localhost" } },
      { db: { host: "localhost", port: 5432 } }
    );
    assert.equal(diff.added.length, 1);
    assert.equal(diff.added[0].path, "db.port");
  });

  it("hasChanges 在有差异时返回 true", () => {
    const differ = new ConfigDiffer();
    const diff = differ.diff({ a: 1 }, { a: 2 });
    assert.equal(diff.hasChanges(), true);
  });

  it("summary 返回可读的变更摘要", () => {
    const differ = new ConfigDiffer();
    const diff = differ.diff(
      { a: 1, b: 2 },
      { a: 99, c: 3 }
    );
    const summary = diff.summary();
    assert.ok(summary.includes("changed"), `summary should mention changed: ${summary}`);
    assert.ok(summary.includes("added"), `summary should mention added: ${summary}`);
    assert.ok(summary.includes("removed"), `summary should mention removed: ${summary}`);
  });

  it("数组值整体比较", () => {
    const differ = new ConfigDiffer();
    const diff = differ.diff(
      { list: [1, 2, 3] },
      { list: [1, 2, 4] }
    );
    assert.equal(diff.changed.length, 1);
    assert.equal(diff.changed[0].path, "list");
  });
});
