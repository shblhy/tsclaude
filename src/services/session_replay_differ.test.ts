import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { SessionReplayDiffer } from "./session_replay_differ.js";

describe("SessionReplayDiffer", () => {
  it("returns empty diff for identical sessions", () => {
    const differ = new SessionReplayDiffer();
    const msgs = [{ role: "user", content: "hi" }, { role: "assistant", content: "hello" }];
    const diff = differ.diff(msgs, msgs);
    assert.equal(diff.added, 0);
    assert.equal(diff.removed, 0);
    assert.equal(diff.changed, 0);
  });

  it("detects added messages", () => {
    const differ = new SessionReplayDiffer();
    const base = [{ role: "user", content: "hi" }];
    const replay = [{ role: "user", content: "hi" }, { role: "assistant", content: "hello" }];
    const diff = differ.diff(base, replay);
    assert.equal(diff.added, 1);
    assert.equal(diff.removed, 0);
  });

  it("detects removed messages", () => {
    const differ = new SessionReplayDiffer();
    const base = [{ role: "user", content: "hi" }, { role: "assistant", content: "hello" }];
    const replay = [{ role: "user", content: "hi" }];
    const diff = differ.diff(base, replay);
    assert.equal(diff.removed, 1);
    assert.equal(diff.added, 0);
  });

  it("detects changed messages at same position", () => {
    const differ = new SessionReplayDiffer();
    const base = [{ role: "user", content: "hello" }];
    const replay = [{ role: "user", content: "hi there" }];
    const diff = differ.diff(base, replay);
    assert.equal(diff.changed, 1);
  });

  it("isIdentical returns true for matching sessions", () => {
    const differ = new SessionReplayDiffer();
    const msgs = [{ role: "user", content: "test" }];
    assert.equal(differ.isIdentical(msgs, msgs), true);
  });

  it("isIdentical returns false for diverged sessions", () => {
    const differ = new SessionReplayDiffer();
    const base = [{ role: "user", content: "a" }];
    const replay = [{ role: "user", content: "b" }];
    assert.equal(differ.isIdentical(base, replay), false);
  });

  it("divergenceIndex returns first index where sessions differ", () => {
    const differ = new SessionReplayDiffer();
    const base = [{ role: "user", content: "hi" }, { role: "assistant", content: "old" }];
    const replay = [{ role: "user", content: "hi" }, { role: "assistant", content: "new" }];
    assert.equal(differ.divergenceIndex(base, replay), 1);
  });

  it("divergenceIndex returns -1 for identical sessions", () => {
    const differ = new SessionReplayDiffer();
    const msgs = [{ role: "user", content: "same" }];
    assert.equal(differ.divergenceIndex(msgs, msgs), -1);
  });

  it("divergenceIndex returns length of shorter array when one is longer", () => {
    const differ = new SessionReplayDiffer();
    const base = [{ role: "user", content: "hi" }];
    const replay = [{ role: "user", content: "hi" }, { role: "assistant", content: "extra" }];
    assert.equal(differ.divergenceIndex(base, replay), 1);
  });

  it("summary includes total counts", () => {
    const differ = new SessionReplayDiffer();
    const base = [{ role: "user", content: "a" }, { role: "assistant", content: "b" }];
    const replay = [{ role: "user", content: "a" }, { role: "assistant", content: "changed" }, { role: "user", content: "extra" }];
    const diff = differ.diff(base, replay);
    assert.equal(diff.total, 3);
    assert.equal(diff.changed, 1);
    assert.equal(diff.added, 1);
  });
});
