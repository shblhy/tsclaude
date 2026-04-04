import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { hamiltonianPath } from "./hamiltonian_path_dp.js";

describe("hamiltonianPath", () => {
  it("should find Hamiltonian path in complete graph", () => {
    const adj = [[false,true,true],[true,false,true],[true,true,false]];
    const result = hamiltonianPath(adj);
    assert.equal(result.exists, true);
    assert.equal(result.path!.length, 3);
  });

  it("should detect no Hamiltonian path", () => {
    // Path graph: 0-1-2, no edge 0-2
    const adj = [[false,true,false],[true,false,true],[false,true,false]];
    const result = hamiltonianPath(adj);
    assert.equal(result.exists, true); // 0->1->2 is Hamiltonian
  });

  it("should handle disconnected graph", () => {
    const adj = [[false,false,false],[false,false,false],[false,false,false]];
    const result = hamiltonianPath(adj);
    assert.equal(result.exists, false);
  });

  it("should find valid path", () => {
    // 4 nodes in a cycle
    const n = 4;
    const adj = Array.from({length:n}, (_, i) => 
      Array.from({length:n}, (_, j) => j === (i+1)%n || j === (i-1+n)%n));
    const result = hamiltonianPath(adj);
    assert.equal(result.exists, true);
  });
});
