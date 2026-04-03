import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { SessionActivityTracker } from "./session_activity_tracker.js";

describe("SessionActivityTracker", () => {
  describe("recordActivity", () => {
    it("records a user message activity", () => {
      const t = new SessionActivityTracker();
      t.recordActivity("user_message");
      assert.equal(t.getCount("user_message"), 1);
    });

    it("increments count for same type", () => {
      const t = new SessionActivityTracker();
      t.recordActivity("user_message");
      t.recordActivity("user_message");
      assert.equal(t.getCount("user_message"), 2);
    });

    it("tracks multiple types independently", () => {
      const t = new SessionActivityTracker();
      t.recordActivity("user_message");
      t.recordActivity("tool_call");
      t.recordActivity("tool_call");
      assert.equal(t.getCount("user_message"), 1);
      assert.equal(t.getCount("tool_call"), 2);
    });
  });

  describe("getCount", () => {
    it("returns 0 for unrecorded type", () => {
      const t = new SessionActivityTracker();
      assert.equal(t.getCount("unknown"), 0);
    });
  });

  describe("getLastActivity", () => {
    it("returns null when no activity", () => {
      const t = new SessionActivityTracker();
      assert.equal(t.getLastActivity(), null);
    });

    it("returns the last recorded activity type", () => {
      const t = new SessionActivityTracker();
      t.recordActivity("user_message");
      t.recordActivity("tool_call");
      assert.equal(t.getLastActivity(), "tool_call");
    });
  });

  describe("getElapsedMs", () => {
    it("returns null before first activity", () => {
      const t = new SessionActivityTracker();
      assert.equal(t.getElapsedMs(), null);
    });

    it("returns non-negative ms after first activity", () => {
      const t = new SessionActivityTracker();
      t.recordActivity("start");
      const elapsed = t.getElapsedMs();
      assert.ok(elapsed !== null && elapsed >= 0);
    });
  });

  describe("getIdleMs", () => {
    it("returns null before any activity", () => {
      const t = new SessionActivityTracker();
      assert.equal(t.getIdleMs(), null);
    });

    it("returns non-negative ms after some activity", () => {
      const t = new SessionActivityTracker();
      t.recordActivity("user_message");
      const idle = t.getIdleMs();
      assert.ok(idle !== null && idle >= 0);
    });
  });

  describe("getSummary", () => {
    it("returns zero totals for new tracker", () => {
      const t = new SessionActivityTracker();
      const s = t.getSummary();
      assert.equal(s.totalActivities, 0);
      assert.equal(s.uniqueTypes, 0);
    });

    it("reflects recorded activities", () => {
      const t = new SessionActivityTracker();
      t.recordActivity("user_message");
      t.recordActivity("tool_call");
      t.recordActivity("user_message");
      const s = t.getSummary();
      assert.equal(s.totalActivities, 3);
      assert.equal(s.uniqueTypes, 2);
    });

    it("includes activity breakdown", () => {
      const t = new SessionActivityTracker();
      t.recordActivity("user_message");
      t.recordActivity("tool_call");
      const s = t.getSummary();
      assert.equal(s.breakdown.get("user_message"), 1);
      assert.equal(s.breakdown.get("tool_call"), 1);
    });
  });

  describe("reset", () => {
    it("clears all activity data", () => {
      const t = new SessionActivityTracker();
      t.recordActivity("user_message");
      t.recordActivity("tool_call");
      t.reset();
      assert.equal(t.getCount("user_message"), 0);
      assert.equal(t.getCount("tool_call"), 0);
      assert.equal(t.getLastActivity(), null);
      assert.equal(t.getElapsedMs(), null);
    });
  });

  describe("isActive", () => {
    it("returns false when no activity", () => {
      const t = new SessionActivityTracker();
      assert.equal(t.isActive(5000), false);
    });

    it("returns true when last activity is within threshold", () => {
      const t = new SessionActivityTracker();
      t.recordActivity("user_message");
      assert.equal(t.isActive(5000), true);
    });
  });
});
