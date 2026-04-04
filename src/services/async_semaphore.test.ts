import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { AsyncSemaphore } from "./async_semaphore.js";

describe("AsyncSemaphore", () => {
  it("should allow up to concurrency tasks simultaneously", async () => {
    const sem = new AsyncSemaphore(2);
    let running = 0;
    let maxRunning = 0;

    const task = async () => {
      await sem.acquire();
      running++;
      maxRunning = Math.max(maxRunning, running);
      await new Promise(r => setTimeout(r, 10));
      running--;
      sem.release();
    };

    await Promise.all([task(), task(), task(), task()]);
    assert.ok(maxRunning <= 2);
  });

  it("should queue tasks when at capacity", async () => {
    const sem = new AsyncSemaphore(1);
    const order: number[] = [];

    const task = async (id: number) => {
      await sem.acquire();
      order.push(id);
      await new Promise(r => setTimeout(r, 5));
      sem.release();
    };

    await Promise.all([task(1), task(2), task(3)]);
    assert.equal(order.length, 3);
  });

  it("should track available permits", async () => {
    const sem = new AsyncSemaphore(3);
    assert.equal(sem.available(), 3);
    await sem.acquire();
    assert.equal(sem.available(), 2);
    sem.release();
    assert.equal(sem.available(), 3);
  });

  it("should work with tryAcquire", () => {
    const sem = new AsyncSemaphore(1);
    assert.equal(sem.tryAcquire(), true);
    assert.equal(sem.tryAcquire(), false);
    sem.release();
    assert.equal(sem.tryAcquire(), true);
  });

  it("should handle runWith helper", async () => {
    const sem = new AsyncSemaphore(2);
    let count = 0;
    await Promise.all(
      Array.from({ length: 5 }, () => sem.runWith(async () => { count++; }))
    );
    assert.equal(count, 5);
  });
});
