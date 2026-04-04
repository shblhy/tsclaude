import { describe, it } from "node:test";
import assert from "node:assert/strict";
import {
  boothSmallestRotation,
  smallestRotation,
  areRotationEquivalent,
} from "./booth_algorithm.js";

describe("boothSmallestRotation", () => {
  it("returns 0 for single character", () => {
    assert.equal(boothSmallestRotation("a"), 0);
  });

  it("finds smallest rotation index for 'baab'", () => {
    // rotations: baab, aabb, abba, bbaa -> smallest is 'aabb' starting at index 1
    const idx = boothSmallestRotation("baab");
    assert.equal(idx, 1);
  });

  it("finds smallest rotation for 'dcba'", () => {
    // rotations: dcba, cbad, badc, adcb -> smallest is 'adcb' at index 3
    const idx = boothSmallestRotation("dcba");
    assert.equal(idx, 3);
  });

  it("returns 0 when string is already smallest rotation", () => {
    const idx = boothSmallestRotation("abcd");
    assert.equal(idx, 0);
  });

  it("handles all same characters", () => {
    const idx = boothSmallestRotation("aaaa");
    assert.equal(idx, 0);
  });

  it("handles empty string", () => {
    assert.equal(boothSmallestRotation(""), 0);
  });
});

describe("smallestRotation", () => {
  it("returns smallest rotation of 'baab'", () => {
    assert.equal(smallestRotation("baab"), "aabb");
  });

  it("returns same string when already smallest", () => {
    assert.equal(smallestRotation("abcd"), "abcd");
  });

  it("handles single char", () => {
    assert.equal(smallestRotation("z"), "z");
  });

  it("handles empty string", () => {
    assert.equal(smallestRotation(""), "");
  });

  it("returns lexicographically smallest for 'cba'", () => {
    // rotations: cba, bac, acb -> smallest is 'acb' at index 2
    assert.equal(smallestRotation("cba"), "acb");
  });
});

describe("areRotationEquivalent", () => {
  it("detects rotation equivalence", () => {
    assert.equal(areRotationEquivalent("abcd", "cdab"), true);
  });

  it("returns false for non-rotations", () => {
    assert.equal(areRotationEquivalent("abcd", "abdc"), false);
  });

  it("returns false for different lengths", () => {
    assert.equal(areRotationEquivalent("ab", "abc"), false);
  });

  it("handles equal strings", () => {
    assert.equal(areRotationEquivalent("abc", "abc"), true);
  });
});
