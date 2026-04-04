import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { LiChaoSegmentTree } from "./lichao_segment_tree.js";

describe("LiChaoSegmentTree", () => {
  it("finds minimum line value at query point", () => {
    const t = new LiChaoSegmentTree(-100, 100);
    t.addLine(1, 0);   // y = x
    t.addLine(-1, 10); // y = -x + 10
    // At x=5: y=x gives 5, y=-x+10 gives 5 => min = 5
    assert.equal(t.queryMin(5), 5);
    // At x=2: y=x gives 2, y=-x+10 gives 8 => min = 2
    assert.equal(t.queryMin(2), 2);
    // At x=8: y=x gives 8, y=-x+10 gives 2 => min = 2
    assert.equal(t.queryMin(8), 2);
  });

  it("handles single line", () => {
    const t = new LiChaoSegmentTree(0, 10);
    t.addLine(2, 3); // y = 2x + 3
    assert.equal(t.queryMin(0), 3);
    assert.equal(t.queryMin(5), 13);
  });

  it("handles horizontal lines", () => {
    const t = new LiChaoSegmentTree(0, 100);
    t.addLine(0, 5);  // y = 5
    t.addLine(0, 3);  // y = 3
    t.addLine(0, 7);  // y = 7
    assert.equal(t.queryMin(0), 3);
    assert.equal(t.queryMin(50), 3);
    assert.equal(t.queryMin(100), 3);
  });

  it("supports many lines", () => {
    const t = new LiChaoSegmentTree(-1000, 1000);
    // Add lines y = i*x - i^2 (tangent lines to parabola)
    for (let i = -10; i <= 10; i++) {
      t.addLine(i, -i * i);
    }
    // Min of lines at x=0: y = 0*0 - 0 = 0, but also i=10: y=0-100=-100
    // All lines at x=0: y = -i^2, so min = -100 (when i=±10)
    assert.equal(t.queryMin(0), -100);
    // At x=10: y = i*10 - i^2 = i*(10-i), maximized at i=5 (y=25)
    // For minimum: check extremes i=-10: y=-10*10-100=-200, i=10: y=100-100=0
    // i=-10 gives -10*10-100=-200
    assert.ok(t.queryMin(10) <= 0);
  });

  it("handles negative slopes", () => {
    const t = new LiChaoSegmentTree(-10, 10);
    t.addLine(-3, 10); // y = -3x + 10
    t.addLine(2, -5);  // y = 2x - 5
    // At x=3: line1 = -9+10=1, line2 = 6-5=1 => min=1
    assert.equal(t.queryMin(3), 1);
    // At x=0: line1=10, line2=-5 => min=-5
    assert.equal(t.queryMin(0), -5);
  });
});
