import { strict as assert } from "assert";
import { test } from "node:test";
import { BoruvkaMST } from "./boruvka_mst";

test("BoruvkaMST simple triangle", () => {
  // Triangle: 0-1 (1), 1-2 (2), 0-2 (4)
  const mst = new BoruvkaMST(3);
  mst.addEdge(0, 1, 1);
  mst.addEdge(1, 2, 2);
  mst.addEdge(0, 2, 4);
  const result = mst.compute();
  assert.equal(result.totalWeight, 3);
  assert.equal(result.edges.length, 2);
});

test("BoruvkaMST square graph", () => {
  const mst = new BoruvkaMST(4);
  mst.addEdge(0, 1, 1);
  mst.addEdge(1, 2, 2);
  mst.addEdge(2, 3, 3);
  mst.addEdge(3, 0, 4);
  mst.addEdge(0, 2, 5);
  const result = mst.compute();
  assert.equal(result.totalWeight, 6); // 1+2+3
  assert.equal(result.edges.length, 3);
});

test("BoruvkaMST single node", () => {
  const mst = new BoruvkaMST(1);
  const result = mst.compute();
  assert.equal(result.totalWeight, 0);
  assert.equal(result.edges.length, 0);
});

test("BoruvkaMST disconnected graph returns partial MST", () => {
  const mst = new BoruvkaMST(4);
  mst.addEdge(0, 1, 1);
  mst.addEdge(2, 3, 2);
  const result = mst.compute();
  assert.equal(result.totalWeight, 3);
  assert.equal(result.edges.length, 2);
});

test("BoruvkaMST selects minimum weight edges", () => {
  const mst = new BoruvkaMST(5);
  mst.addEdge(0, 1, 10);
  mst.addEdge(0, 2, 6);
  mst.addEdge(0, 3, 5);
  mst.addEdge(1, 3, 15);
  mst.addEdge(2, 3, 4);
  mst.addEdge(3, 4, 8);
  const result = mst.compute();
  assert.equal(result.totalWeight, 27); // 4+5+8+10
  assert.equal(result.edges.length, 4);
});
