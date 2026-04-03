import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { ConfigMerger } from "./config_merger.ts";

describe("ConfigMerger", () => {
  it("merges two flat configs", () => {
    const result = ConfigMerger.merge([{ a: 1 }, { b: 2 }]);
    assert.deepEqual(result, { a: 1, b: 2 });
  });

  it("later config overrides earlier", () => {
    const result = ConfigMerger.merge([{ a: 1 }, { a: 2 }]);
    assert.equal(result.a, 2);
  });

  it("deep merges nested objects", () => {
    const result = ConfigMerger.merge([
      { db: { host: "localhost", port: 5432 } },
      { db: { port: 5433 } },
    ]);
    assert.deepEqual(result.db, { host: "localhost", port: 5433 });
  });

  it("replaces arrays by default", () => {
    const result = ConfigMerger.merge([
      { tags: ["a", "b"] },
      { tags: ["c"] },
    ]);
    assert.deepEqual(result.tags, ["c"]);
  });

  it("appends arrays with append strategy", () => {
    const result = ConfigMerger.merge(
      [{ tags: ["a", "b"] }, { tags: ["c"] }],
      { arrayStrategy: "append" }
    );
    assert.deepEqual(result.tags, ["a", "b", "c"]);
  });

  it("get reads a top-level key", () => {
    const cfg = { port: 3000 };
    assert.equal(ConfigMerger.get(cfg, "port"), 3000);
  });

  it("get reads a nested path", () => {
    const cfg = { db: { host: "localhost" } };
    assert.equal(ConfigMerger.get(cfg, "db.host"), "localhost");
  });

  it("get returns undefined for missing path", () => {
    const cfg = { a: 1 };
    assert.equal(ConfigMerger.get(cfg, "b.c"), undefined);
  });

  it("set creates a new config with updated path", () => {
    const cfg = { db: { host: "localhost", port: 5432 } };
    const updated = ConfigMerger.set(cfg, "db.port", 5433);
    assert.deepEqual(updated.db, { host: "localhost", port: 5433 });
    assert.deepEqual(cfg.db, { host: "localhost", port: 5432 }); // original unchanged
  });

  it("set creates intermediate paths", () => {
    const cfg = {};
    const updated = ConfigMerger.set(cfg, "a.b.c", 42);
    assert.equal(ConfigMerger.get(updated, "a.b.c"), 42);
  });
});
