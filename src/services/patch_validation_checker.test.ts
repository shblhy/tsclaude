import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { PatchValidationChecker, PatchError } from "./patch_validation_checker.js";

describe("PatchValidationChecker", () => {
  const validPatch = `--- a/foo.ts
+++ b/foo.ts
@@ -1,3 +1,4 @@
 line1
-line2
+line2 modified
+line2b
 line3
`;

  it("accepts a valid unified diff", () => {
    const c = new PatchValidationChecker();
    const result = c.validate(validPatch);
    assert.equal(result.valid, true);
    assert.equal(result.errors.length, 0);
  });

  it("rejects empty string", () => {
    const c = new PatchValidationChecker();
    const result = c.validate("");
    assert.equal(result.valid, false);
    assert.ok(result.errors.some(e => e === PatchError.EMPTY));
  });

  it("rejects patch missing --- header", () => {
    const c = new PatchValidationChecker();
    const result = c.validate("+++ b/foo.ts\n@@ -1 +1 @@\n line1\n");
    assert.equal(result.valid, false);
    assert.ok(result.errors.some(e => e === PatchError.MISSING_HEADER));
  });

  it("rejects patch missing +++ header", () => {
    const c = new PatchValidationChecker();
    const result = c.validate("--- a/foo.ts\n@@ -1 +1 @@\n line1\n");
    assert.equal(result.valid, false);
    assert.ok(result.errors.some(e => e === PatchError.MISSING_HEADER));
  });

  it("rejects patch missing hunk header", () => {
    const c = new PatchValidationChecker();
    const result = c.validate("--- a/foo.ts\n+++ b/foo.ts\n line1\n");
    assert.equal(result.valid, false);
    assert.ok(result.errors.some(e => e === PatchError.MISSING_HUNK));
  });

  it("hunkCount returns 1 for single hunk", () => {
    const c = new PatchValidationChecker();
    assert.equal(c.hunkCount(validPatch), 1);
  });

  it("hunkCount returns 2 for two hunks", () => {
    const c = new PatchValidationChecker();
    const two = validPatch + "@@ -10,2 +10,2 @@\n line10\n-line11\n+line11 mod\n";
    assert.equal(c.hunkCount(two), 2);
  });

  it("filePaths extracts from/to filenames", () => {
    const c = new PatchValidationChecker();
    const paths = c.filePaths(validPatch);
    assert.deepEqual(paths, { from: "a/foo.ts", to: "b/foo.ts" });
  });

  it("isAddOnly returns true when patch has only additions", () => {
    const c = new PatchValidationChecker();
    const add = "--- a/new.ts\n+++ b/new.ts\n@@ -0,0 +1,2 @@\n+line1\n+line2\n";
    assert.equal(c.isAddOnly(add), true);
  });

  it("isAddOnly returns false for mixed patch", () => {
    const c = new PatchValidationChecker();
    assert.equal(c.isAddOnly(validPatch), false);
  });
});
