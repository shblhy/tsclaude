import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { FreeListAllocator } from "./free_list_allocator.js";

describe("FreeListAllocator", () => {
  it("allocates memory blocks", () => {
    const alloc = new FreeListAllocator(1024);
    const ptr1 = alloc.alloc(64);
    const ptr2 = alloc.alloc(128);
    assert.ok(ptr1 !== null);
    assert.ok(ptr2 !== null);
    assert.notEqual(ptr1, ptr2);
  });

  it("frees and reuses memory", () => {
    const alloc = new FreeListAllocator(256);
    const ptr1 = alloc.alloc(64);
    assert.ok(ptr1 !== null);
    alloc.free(ptr1!);
    const ptr2 = alloc.alloc(64);
    // Should reuse the freed block
    assert.equal(ptr2, ptr1);
  });

  it("coalesces adjacent free blocks", () => {
    const alloc = new FreeListAllocator(256);
    const ptr1 = alloc.alloc(64);
    const ptr2 = alloc.alloc(64);
    assert.ok(ptr1 !== null && ptr2 !== null);
    alloc.free(ptr1!);
    alloc.free(ptr2!);
    // After coalescing, should be able to allocate 128 bytes
    const ptr3 = alloc.alloc(128);
    assert.ok(ptr3 !== null);
  });

  it("returns null when out of memory", () => {
    const alloc = new FreeListAllocator(64);
    const ptr1 = alloc.alloc(32);
    assert.ok(ptr1 !== null);
    const ptr2 = alloc.alloc(32);
    assert.ok(ptr2 !== null);
    const ptr3 = alloc.alloc(1);
    assert.equal(ptr3, null);
  });

  it("tracks used and free bytes", () => {
    const alloc = new FreeListAllocator(128);
    assert.equal(alloc.freeBytes(), 128);
    const ptr = alloc.alloc(48);
    assert.ok(alloc.freeBytes() < 128);
    alloc.free(ptr!);
    assert.equal(alloc.freeBytes(), 128);
  });
});
