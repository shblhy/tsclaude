import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { TerminalColorScheme } from "./terminal_color_scheme.ts";

describe("TerminalColorScheme", () => {
  it("default scheme has standard named colors", () => {
    const s = new TerminalColorScheme();
    assert.ok(s.get("error"));
    assert.ok(s.get("success"));
    assert.ok(s.get("warning"));
    assert.ok(s.get("info"));
  });

  it("get returns ANSI escape code for named color", () => {
    const s = new TerminalColorScheme();
    const code = s.get("error");
    assert.ok(typeof code === "string" && code.length > 0);
  });

  it("apply wraps text with color and reset", () => {
    const s = new TerminalColorScheme();
    const colored = s.apply("error", "Error message");
    assert.ok(colored.includes("Error message"));
    // should start with escape code and end with reset
    assert.ok(colored.startsWith("\x1b["));
    assert.ok(colored.includes("\x1b[0m"));
  });

  it("set registers a custom color by name", () => {
    const s = new TerminalColorScheme();
    s.set("custom", "\x1b[95m");
    assert.equal(s.get("custom"), "\x1b[95m");
  });

  it("apply uses custom color when set", () => {
    const s = new TerminalColorScheme();
    s.set("brand", "\x1b[35m");
    const colored = s.apply("brand", "hello");
    assert.ok(colored.includes("\x1b[35m"));
  });

  it("apply returns plain text for unknown color name", () => {
    const s = new TerminalColorScheme();
    const result = s.apply("nonexistent", "plain text");
    assert.equal(result, "plain text");
  });

  it("strip removes all ANSI escape codes", () => {
    const s = new TerminalColorScheme();
    const colored = s.apply("error", "Error");
    assert.equal(s.strip(colored), "Error");
  });

  it("noColor mode disables all coloring", () => {
    const s = new TerminalColorScheme({ noColor: true });
    const result = s.apply("error", "plain");
    assert.equal(result, "plain");
    assert.equal(s.strip(result), "plain");
  });

  it("definedColors returns all registered color names", () => {
    const s = new TerminalColorScheme();
    const colors = s.definedColors();
    assert.ok(colors.includes("error"));
    assert.ok(colors.includes("success"));
  });

  it("has returns true for registered color", () => {
    const s = new TerminalColorScheme();
    assert.equal(s.has("error"), true);
    assert.equal(s.has("nonexistent"), false);
  });

  it("reset restores default scheme", () => {
    const s = new TerminalColorScheme();
    s.set("custom", "\x1b[95m");
    s.reset();
    assert.equal(s.has("custom"), false);
    assert.equal(s.has("error"), true);
  });
});
