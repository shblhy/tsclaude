import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { lSystemExpand, lSystemToTurtle, TurtleState } from "./l_system.js";

describe("L-System", () => {
  it("expands axiom with rules - depth 0", () => {
    const result = lSystemExpand("F", { F: "F+F-F-F+F" }, 0);
    assert.equal(result, "F");
  });

  it("expands Koch curve - depth 1", () => {
    const result = lSystemExpand("F", { F: "F+F-F-F+F" }, 1);
    assert.equal(result, "F+F-F-F+F");
  });

  it("expands Koch curve - depth 2", () => {
    const result = lSystemExpand("F", { F: "F+F-F-F+F" }, 2);
    // Each F replaced again
    assert.ok(result.length > 10);
    assert.ok(result.includes("+"));
  });

  it("handles Dragon curve axiom", () => {
    // Dragon curve: F -> F+G, G -> F-G
    const result = lSystemExpand("FG", { F: "F+G", G: "F-G" }, 1);
    assert.equal(result, "F+GF-G");
  });

  it("turtle interpretation produces points", () => {
    const points = lSystemToTurtle("F+F+F+F", 90);
    assert.ok(points.length >= 4); // at least start + 4 F moves
  });

  it("turtle creates a square with F+F+F+F at 90 degrees", () => {
    const points = lSystemToTurtle("F+F+F+F", 90);
    // Should return to approximately start
    const start = points[0];
    const end = points[points.length - 1];
    assert.ok(Math.abs(start.x - end.x) < 0.01);
    assert.ok(Math.abs(start.y - end.y) < 0.01);
  });
});
