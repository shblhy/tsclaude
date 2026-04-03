import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { ShellEscapeSanitizer } from "./shell_escape_sanitizer.js";

describe("ShellEscapeSanitizer", () => {
  const s = new ShellEscapeSanitizer();

  describe("escapeArg", () => {
    it("wraps simple string in single quotes", () => {
      assert.equal(s.escapeArg("hello"), "'hello'");
    });

    it("escapes single quote inside argument", () => {
      const result = s.escapeArg("it's");
      // single quotes can't be inside single-quoted strings
      // standard trick: 'it'"'"'s'
      assert.ok(!result.includes("it's")); // not literal single quote inside
      assert.ok(result.includes("it"));
      assert.ok(result.includes("s"));
    });

    it("handles empty string", () => {
      assert.equal(s.escapeArg(""), "''");
    });

    it("handles string with spaces", () => {
      const result = s.escapeArg("hello world");
      assert.ok(result.includes("hello") && result.includes("world"));
    });

    it("handles string with special shell chars", () => {
      const result = s.escapeArg("foo$bar`baz");
      assert.ok(!result.includes("$") || result.startsWith("'")); // $ is safely quoted
    });
  });

  describe("escapeArgs", () => {
    it("escapes and joins multiple args with spaces", () => {
      const result = s.escapeArgs(["ls", "-la", "my dir"]);
      assert.ok(result.includes("ls"));
      assert.ok(result.includes("-la"));
      assert.ok(result.includes("my") && result.includes("dir"));
    });

    it("returns empty string for empty array", () => {
      assert.equal(s.escapeArgs([]), "");
    });
  });

  describe("containsDangerousPatterns", () => {
    it("detects command substitution $(...)", () => {
      assert.equal(s.containsDangerousPatterns("echo $(whoami)"), true);
    });

    it("detects backtick command substitution", () => {
      assert.equal(s.containsDangerousPatterns("echo `whoami`"), true);
    });

    it("detects shell pipe injection", () => {
      assert.equal(s.containsDangerousPatterns("ls | rm -rf /"), true);
    });

    it("detects semicolon command chaining", () => {
      assert.equal(s.containsDangerousPatterns("ls; rm -rf /"), true);
    });

    it("detects double ampersand chaining", () => {
      assert.equal(s.containsDangerousPatterns("ls && rm -rf /"), true);
    });

    it("detects output redirection", () => {
      assert.equal(s.containsDangerousPatterns("echo hi > /etc/passwd"), true);
    });

    it("returns false for safe command", () => {
      assert.equal(s.containsDangerousPatterns("ls -la /home"), false);
    });

    it("returns false for empty string", () => {
      assert.equal(s.containsDangerousPatterns(""), false);
    });
  });

  describe("sanitizeFilePath", () => {
    it("removes null bytes from path", () => {
      const result = s.sanitizeFilePath("/foo\x00bar");
      assert.ok(!result.includes("\x00"));
    });

    it("collapses multiple slashes", () => {
      const result = s.sanitizeFilePath("/foo//bar///baz");
      assert.ok(!result.includes("//"));
    });

    it("preserves valid path", () => {
      assert.equal(s.sanitizeFilePath("/foo/bar/baz.ts"), "/foo/bar/baz.ts");
    });

    it("trims whitespace", () => {
      assert.equal(s.sanitizeFilePath("  /foo/bar  "), "/foo/bar");
    });
  });

  describe("isPathTraversal", () => {
    it("detects .. traversal", () => {
      assert.equal(s.isPathTraversal("../etc/passwd"), true);
    });

    it("detects encoded traversal", () => {
      assert.equal(s.isPathTraversal("..%2Fetc%2Fpasswd"), true);
    });

    it("returns false for normal path", () => {
      assert.equal(s.isPathTraversal("/foo/bar/baz"), false);
    });

    it("returns false for path with single dot", () => {
      assert.equal(s.isPathTraversal("./foo/bar"), false);
    });
  });
});
