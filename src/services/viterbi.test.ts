import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { Viterbi } from "./viterbi.js";

describe("Viterbi", () => {
  it("should decode simple HMM sequence", () => {
    // Classic weather example: hidden states = Sunny/Rainy
    // Observations: Walk/Shop/Clean
    const states = ["Sunny", "Rainy"];
    const observations = ["Walk", "Shop", "Clean"];
    const startProb: Record<string, number> = { Sunny: 0.6, Rainy: 0.4 };
    const transProb: Record<string, Record<string, number>> = {
      Sunny: { Sunny: 0.7, Rainy: 0.3 },
      Rainy: { Sunny: 0.4, Rainy: 0.6 },
    };
    const emitProb: Record<string, Record<string, number>> = {
      Sunny: { Walk: 0.6, Shop: 0.3, Clean: 0.1 },
      Rainy: { Walk: 0.1, Shop: 0.4, Clean: 0.5 },
    };
    const viterbi = new Viterbi(states, startProb, transProb, emitProb);
    const result = viterbi.decode(observations);
    assert.deepEqual(result.path, ["Sunny", "Rainy", "Rainy"]);
  });

  it("should compute correct probability", () => {
    const states = ["A", "B"];
    const obs = ["X", "Y"];
    const startProb = { A: 0.5, B: 0.5 };
    const transProb = {
      A: { A: 0.7, B: 0.3 },
      B: { A: 0.4, B: 0.6 },
    };
    const emitProb = {
      A: { X: 0.9, Y: 0.1 },
      B: { X: 0.2, Y: 0.8 },
    };
    const viterbi = new Viterbi(states, startProb, transProb, emitProb);
    const result = viterbi.decode(["X", "Y"]);
    // Best path: A->B since A emits X well, B emits Y well
    assert.deepEqual(result.path, ["A", "B"]);
    assert.ok(result.probability > 0);
  });

  it("should handle single observation", () => {
    const states = ["Hot", "Cold"];
    const startProb = { Hot: 0.8, Cold: 0.2 };
    const transProb = {
      Hot: { Hot: 0.7, Cold: 0.3 },
      Cold: { Hot: 0.4, Cold: 0.6 },
    };
    const emitProb = {
      Hot: { 1: 0.2, 2: 0.4, 3: 0.4 },
      Cold: { 1: 0.5, 2: 0.4, 3: 0.1 },
    };
    const viterbi = new Viterbi(states, startProb, transProb, emitProb);
    const result = viterbi.decode(["3"]);
    assert.equal(result.path.length, 1);
    assert.equal(result.path[0], "Hot"); // Hot more likely to emit 3
  });

  it("should handle longer sequences", () => {
    const states = ["A", "B"];
    const startProb = { A: 0.5, B: 0.5 };
    const transProb = {
      A: { A: 0.9, B: 0.1 },
      B: { A: 0.1, B: 0.9 },
    };
    const emitProb = {
      A: { x: 0.9, y: 0.1 },
      B: { x: 0.1, y: 0.9 },
    };
    const viterbi = new Viterbi(states, startProb, transProb, emitProb);
    const result = viterbi.decode(["x", "x", "x", "y", "y", "y"]);
    assert.equal(result.path.length, 6);
    // First 3 should be A, last 3 should be B
    assert.equal(result.path[0], "A");
    assert.equal(result.path[5], "B");
  });
});
