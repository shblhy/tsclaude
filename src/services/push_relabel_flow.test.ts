import { test } from "node:test";
import assert from "node:assert/strict";
import { PushRelabelFlow } from "./push_relabel_flow.js";

test("simple 4-node network", () => {
  // s=0, t=3
  const g = new PushRelabelFlow(4, 0, 3);
  g.addEdge(0, 1, 10);
  g.addEdge(0, 2, 10);
  g.addEdge(1, 3, 10);
  g.addEdge(2, 3, 10);
  g.addEdge(1, 2, 2);
  assert.equal(g.maxflow(), 20);
});

test("bottleneck flow", () => {
  const g = new PushRelabelFlow(3, 0, 2);
  g.addEdge(0, 1, 5);
  g.addEdge(1, 2, 3);
  assert.equal(g.maxflow(), 3);
});

test("disconnected returns 0", () => {
  const g = new PushRelabelFlow(4, 0, 3);
  g.addEdge(0, 1, 10);
  g.addEdge(2, 3, 10);
  assert.equal(g.maxflow(), 0);
});
