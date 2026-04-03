import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { PaginationHelper } from "./pagination_helper.ts";

const items = Array.from({ length: 25 }, (_, i) => ({ id: String(i + 1), value: i + 1 }));

describe("PaginationHelper", () => {
  it("returns first page", () => {
    const result = PaginationHelper.paginate(items, 1, 10);
    assert.equal(result.items.length, 10);
    assert.equal(result.items[0].id, "1");
  });

  it("returns last page with partial items", () => {
    const result = PaginationHelper.paginate(items, 3, 10);
    assert.equal(result.items.length, 5);
    assert.equal(result.pageInfo.hasNext, false);
  });

  it("has correct page info", () => {
    const result = PaginationHelper.paginate(items, 2, 10);
    assert.equal(result.pageInfo.totalPages, 3);
    assert.equal(result.pageInfo.hasPrev, true);
    assert.equal(result.pageInfo.hasNext, true);
  });

  it("clamps page to valid range", () => {
    const result = PaginationHelper.paginate(items, 100, 10);
    assert.equal(result.pageInfo.page, 3); // last page
  });

  it("cursor paginate returns first batch", () => {
    const result = PaginationHelper.cursorPaginate(items, null, 5);
    assert.equal(result.items.length, 5);
    assert.equal(result.hasMore, true);
    assert.equal(result.nextCursor, "5");
  });

  it("cursor paginate continues from cursor", () => {
    const result = PaginationHelper.cursorPaginate(items, "5", 5);
    assert.equal(result.items[0].id, "6");
    assert.equal(result.nextCursor, "10");
  });

  it("cursor paginate last page has no nextCursor", () => {
    const result = PaginationHelper.cursorPaginate(items, "20", 10);
    assert.equal(result.hasMore, false);
    assert.equal(result.nextCursor, null);
  });

  it("offset calculates correct value", () => {
    assert.equal(PaginationHelper.offset(3, 10), 20);
    assert.equal(PaginationHelper.offset(1, 10), 0);
  });

  it("totalPages computes correctly", () => {
    assert.equal(PaginationHelper.totalPages(25, 10), 3);
    assert.equal(PaginationHelper.totalPages(0, 10), 1);
    assert.equal(PaginationHelper.totalPages(10, 10), 1);
  });
});
