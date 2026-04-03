import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { ObjectPool } from "./object_pool.ts";

describe("ObjectPool", () => {
  it("creates objects via factory", () => {
    let id = 0;
    const pool = new ObjectPool({ factory: () => ({ id: ++id }) });
    const obj = pool.acquire();
    assert.equal(obj.id, 1);
  });

  it("reuses released objects", () => {
    let createCount = 0;
    const pool = new ObjectPool({ factory: () => ({ n: ++createCount }) });
    const a = pool.acquire();
    pool.release(a);
    const b = pool.acquire();
    assert.equal(b, a); // 同一对象被复用
    assert.equal(createCount, 1);
  });

  it("respects maxSize limit", () => {
    const pool = new ObjectPool({ factory: () => ({}), maxSize: 2 });
    const objs = [pool.acquire(), pool.acquire(), pool.acquire()];
    objs.forEach(o => pool.release(o));
    assert.equal(pool.size, 2); // 超出部分丢弃
  });

  it("calls reset on release", () => {
    const pool = new ObjectPool({
      factory: () => ({ value: 0 }),
      reset: (o) => { o.value = 0; },
    });
    const obj = pool.acquire();
    obj.value = 99;
    pool.release(obj);
    const reused = pool.acquire();
    assert.equal(reused.value, 0);
  });

  it("pre-populates with initialSize", () => {
    const pool = new ObjectPool({ factory: () => ({}), initialSize: 3 });
    assert.equal(pool.size, 3);
  });

  it("tracks active count", () => {
    const pool = new ObjectPool({ factory: () => ({}) });
    const a = pool.acquire();
    pool.acquire();
    assert.equal(pool.activeCount, 2);
    pool.release(a);
    assert.equal(pool.activeCount, 1);
  });

  it("clears all pooled objects", () => {
    const pool = new ObjectPool({ factory: () => ({}), initialSize: 5 });
    pool.clear();
    assert.equal(pool.size, 0);
  });
});
