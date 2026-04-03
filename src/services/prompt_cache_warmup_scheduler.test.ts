import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { PromptCacheWarmupScheduler } from "./prompt_cache_warmup_scheduler.js";

describe("PromptCacheWarmupScheduler", () => {
  it("schedules warmup for a prompt key", () => {
    const scheduler = new PromptCacheWarmupScheduler();
    scheduler.schedule("sys-prompt-v1", 1000);
    assert.equal(scheduler.isScheduled("sys-prompt-v1"), true);
  });

  it("returns false for unscheduled key", () => {
    const scheduler = new PromptCacheWarmupScheduler();
    assert.equal(scheduler.isScheduled("nonexistent"), false);
  });

  it("tracks scheduled count", () => {
    const scheduler = new PromptCacheWarmupScheduler();
    scheduler.schedule("key-a", 500);
    scheduler.schedule("key-b", 1000);
    assert.equal(scheduler.scheduledCount, 2);
  });

  it("cancels a scheduled warmup", () => {
    const scheduler = new PromptCacheWarmupScheduler();
    scheduler.schedule("sys-prompt-v1", 2000);
    scheduler.cancel("sys-prompt-v1");
    assert.equal(scheduler.isScheduled("sys-prompt-v1"), false);
  });

  it("records warmup execution", () => {
    const scheduler = new PromptCacheWarmupScheduler();
    scheduler.schedule("key-x", 100);
    scheduler.markWarmedUp("key-x");
    assert.equal(scheduler.isWarmedUp("key-x"), true);
  });

  it("warmedUp count increases after markWarmedUp", () => {
    const scheduler = new PromptCacheWarmupScheduler();
    scheduler.schedule("k1", 100);
    scheduler.schedule("k2", 200);
    scheduler.markWarmedUp("k1");
    assert.equal(scheduler.warmedUpCount, 1);
  });

  it("pendingKeys returns only scheduled but not warmed up keys", () => {
    const scheduler = new PromptCacheWarmupScheduler();
    scheduler.schedule("a", 100);
    scheduler.schedule("b", 200);
    scheduler.markWarmedUp("a");
    const pending = scheduler.pendingKeys;
    assert.deepEqual(pending, ["b"]);
  });

  it("getIntervalMs returns configured interval", () => {
    const scheduler = new PromptCacheWarmupScheduler();
    scheduler.schedule("k", 1500);
    assert.equal(scheduler.getIntervalMs("k"), 1500);
  });

  it("returns undefined for interval of unknown key", () => {
    const scheduler = new PromptCacheWarmupScheduler();
    assert.equal(scheduler.getIntervalMs("no-such"), undefined);
  });

  it("clear removes all scheduled entries", () => {
    const scheduler = new PromptCacheWarmupScheduler();
    scheduler.schedule("a", 100);
    scheduler.schedule("b", 200);
    scheduler.clear();
    assert.equal(scheduler.scheduledCount, 0);
    assert.equal(scheduler.warmedUpCount, 0);
  });

  it("reschedule updates interval for existing key", () => {
    const scheduler = new PromptCacheWarmupScheduler();
    scheduler.schedule("k", 1000);
    scheduler.schedule("k", 2000);
    assert.equal(scheduler.getIntervalMs("k"), 2000);
    assert.equal(scheduler.scheduledCount, 1);
  });
});
