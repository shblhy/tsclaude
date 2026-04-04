import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { CentroidDecomposition } from "./centroid_decomposition.js";

describe("CentroidDecomposition", () => {
  it("finds centroid of path graph", () => {
    // Path: 0-1-2-3-4
    const cd = new CentroidDecomposition(5);
    cd.addEdge(0, 1);
    cd.addEdge(1, 2);
    cd.addEdge(2, 3);
    cd.addEdge(3, 4);
    const centroid = cd.findCentroid(0, -1, 5);
    assert.equal(centroid, 2); // Middle node is centroid
  });

  it("finds centroid of star graph", () => {
    // Star: center=0, leaves=1,2,3,4
    const cd = new CentroidDecomposition(5);
    cd.addEdge(0, 1);
    cd.addEdge(0, 2);
    cd.addEdge(0, 3);
    cd.addEdge(0, 4);
    const centroid = cd.findCentroid(0, -1, 5);
    assert.equal(centroid, 0); // Center is centroid
  });

  it("counts paths of given length", () => {
    // Path: 0-1-2-3 with unit weights
    const cd = new CentroidDecomposition(4);
    cd.addEdge(0, 1);
    cd.addEdge(1, 2);
    cd.addEdge(2, 3);
    cd.build();
    // Paths of length 1: (0,1),(1,2),(2,3) => 3
    assert.equal(cd.countPathsOfLength(1), 3);
    // Paths of length 2: (0,2),(1,3) => 2
    assert.equal(cd.countPathsOfLength(2), 2);
    // Paths of length 3: (0,3) => 1
    assert.equal(cd.countPathsOfLength(3), 1);
  });
});
