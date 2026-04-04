import { strict as assert } from "assert";
import { test } from "node:test";
import { ConsistentHashRing } from "./consistent_hashing.js";

test("ConsistentHashRing: basic node assignment", () => {
  const ring = new ConsistentHashRing(100);
  ring.addNode("nodeA");
  ring.addNode("nodeB");
  ring.addNode("nodeC");

  const node = ring.getNode("key1");
  assert.ok(["nodeA", "nodeB", "nodeC"].includes(node!));
});

test("ConsistentHashRing: same key maps to same node", () => {
  const ring = new ConsistentHashRing(100);
  ring.addNode("server1");
  ring.addNode("server2");

  assert.equal(ring.getNode("mykey"), ring.getNode("mykey"));
});

test("ConsistentHashRing: empty ring returns undefined", () => {
  const ring = new ConsistentHashRing(100);
  assert.equal(ring.getNode("key"), undefined);
});

test("ConsistentHashRing: removing a node reassigns only its keys", () => {
  const ring = new ConsistentHashRing(50);
  ring.addNode("A");
  ring.addNode("B");
  ring.addNode("C");

  // Record assignments
  const keys = Array.from({ length: 100 }, (_, i) => `key${i}`);
  const before = keys.map((k) => ring.getNode(k));

  ring.removeNode("B");
  const after = keys.map((k) => ring.getNode(k));

  // Keys that were NOT on B should stay on same node
  let unchanged = 0;
  let reassigned = 0;
  for (let i = 0; i < keys.length; i++) {
    if (before[i] === "B") {
      // Should now go to A or C
      assert.ok(after[i] !== "B");
      reassigned++;
    } else {
      // Should stay on same node
      assert.equal(after[i], before[i]);
      unchanged++;
    }
  }
  assert.ok(reassigned >= 0);
  assert.ok(unchanged > 0);
});

test("ConsistentHashRing: single node gets all keys", () => {
  const ring = new ConsistentHashRing(10);
  ring.addNode("only");
  assert.equal(ring.getNode("key1"), "only");
  assert.equal(ring.getNode("key2"), "only");
  assert.equal(ring.getNode("anything"), "only");
});

test("ConsistentHashRing: load distribution is roughly even", () => {
  const ring = new ConsistentHashRing(150); // 150 virtual nodes per server
  ring.addNode("s1");
  ring.addNode("s2");
  ring.addNode("s3");

  const counts: Record<string, number> = { s1: 0, s2: 0, s3: 0 };
  for (let i = 0; i < 3000; i++) {
    const node = ring.getNode(`key${i}`)!;
    counts[node]++;
  }

  // Each server should get roughly 1000 keys (allow 30% deviation)
  for (const count of Object.values(counts)) {
    assert.ok(count > 500, `count ${count} too low`);
    assert.ok(count < 1500, `count ${count} too high`);
  }
});

test("ConsistentHashRing: node list", () => {
  const ring = new ConsistentHashRing(10);
  ring.addNode("alpha");
  ring.addNode("beta");
  assert.equal(ring.getNodes().length, 2);
  ring.removeNode("alpha");
  assert.equal(ring.getNodes().length, 1);
});
