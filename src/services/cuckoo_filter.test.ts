import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { CuckooFilter } from "./cuckoo_filter.js";

describe("CuckooFilter", () => {
  it("inserts and looks up elements", () => {
    const cf = new CuckooFilter(1000);
    cf.insert("hello");
    cf.insert("world");
    assert.equal(cf.contains("hello"), true);
    assert.equal(cf.contains("world"), true);
  });

  it("returns false for elements not inserted", () => {
    const cf = new CuckooFilter(1000);
    cf.insert("present");
    assert.equal(cf.contains("absent"), false);
    assert.equal(cf.contains("also_absent"), false);
  });

  it("supports delete operation", () => {
    const cf = new CuckooFilter(1000);
    cf.insert("deleteme");
    assert.equal(cf.contains("deleteme"), true);
    cf.delete("deleteme");
    assert.equal(cf.contains("deleteme"), false);
  });

  it("handles many insertions", () => {
    const cf = new CuckooFilter(5000);
    const items: string[] = [];
    for (let i = 0; i < 500; i++) {
      const s = `item_${i}`;
      items.push(s);
      cf.insert(s);
    }
    let found = 0;
    for (const item of items) {
      if (cf.contains(item)) found++;
    }
    // No false negatives allowed
    assert.equal(found, 500);
  });

  it("false positive rate is low", () => {
    const cf = new CuckooFilter(10000);
    for (let i = 0; i < 1000; i++) cf.insert(`inserted_${i}`);
    let fp = 0;
    for (let i = 0; i < 1000; i++) {
      if (cf.contains(`notinserted_${i}`)) fp++;
    }
    // false positive rate should be << 10%
    assert.ok(fp < 100, `Too many false positives: ${fp}`);
  });

  it("tracks count of inserted items", () => {
    const cf = new CuckooFilter(1000);
    cf.insert("a"); cf.insert("b"); cf.insert("c");
    assert.equal(cf.size(), 3);
    cf.delete("b");
    assert.equal(cf.size(), 2);
  });

  it("duplicate inserts are handled", () => {
    const cf = new CuckooFilter(1000);
    assert.equal(cf.insert("dup"), true);
    cf.insert("dup");
    assert.equal(cf.contains("dup"), true);
  });
});
