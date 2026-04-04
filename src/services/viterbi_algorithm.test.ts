import { test } from "node:test";
import assert from "node:assert/strict";
import { viterbi } from "./viterbi_algorithm.js";

test("simple HMM decoding", () => {
  // 2 states: 0=Rain, 1=Sun
  // Initial: [0.6, 0.4]
  // Transition: Rain->Rain=0.7, Rain->Sun=0.3, Sun->Rain=0.4, Sun->Sun=0.6
  // Emission: Rain: [0.1, 0.4, 0.5], Sun: [0.6, 0.3, 0.1]
  // Observation sequence: [0, 1, 2] (Walk, Shop, Clean)
  const initial = [Math.log(0.6), Math.log(0.4)];
  const transition = [
    [Math.log(0.7), Math.log(0.3)],
    [Math.log(0.4), Math.log(0.6)]
  ];
  const emission = [
    [Math.log(0.1), Math.log(0.4), Math.log(0.5)],
    [Math.log(0.6), Math.log(0.3), Math.log(0.1)]
  ];
  const { path } = viterbi([0, 1, 2], initial, transition, emission);
  assert.equal(path.length, 3);
  // Rain is most likely for obs 1,2; Sun for obs 0
  assert.equal(path[0], 1); // Sun for Walk
  assert.equal(path[1], 0); // Rain for Shop
  assert.equal(path[2], 0); // Rain for Clean
});

test("single observation", () => {
  const initial = [Math.log(0.5), Math.log(0.5)];
  const transition = [[Math.log(0.5), Math.log(0.5)], [Math.log(0.5), Math.log(0.5)]];
  const emission = [[Math.log(0.8), Math.log(0.2)], [Math.log(0.3), Math.log(0.7)]];
  const { path } = viterbi([0], initial, transition, emission);
  assert.equal(path[0], 0); // state 0 emits obs 0 with prob 0.8
});
