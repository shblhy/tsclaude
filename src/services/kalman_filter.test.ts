import { strict as assert } from "node:assert";
import { test } from "node:test";
import { KalmanFilter1D, KalmanFilterND } from "./kalman_filter.js";

test("KalmanFilter1D: filters noisy constant signal", () => {
  const kf = new KalmanFilter1D({ processNoise: 0.01, measurementNoise: 1.0 });
  
  // True value is 5.0, noisy measurements
  const measurements = [4.8, 5.2, 4.9, 5.1, 5.0, 4.7, 5.3, 5.0];
  let estimate = 0;
  for (const z of measurements) {
    estimate = kf.update(z).estimate;
  }
  // After many updates, should be close to 5.0
  assert.ok(Math.abs(estimate - 5) < 0.5, `Expected ~5, got ${estimate}`);
});

test("KalmanFilter1D: tracks moving signal", () => {
  const kf = new KalmanFilter1D({ processNoise: 0.1, measurementNoise: 0.5 });
  // Signal increases by 1 each step
  let estimates: number[] = [];
  for (let i = 0; i < 10; i++) {
    const result = kf.update(i * 1.0 + (Math.random() - 0.5) * 0.2);
    estimates.push(result.estimate);
  }
  // Estimates should be generally increasing
  assert.ok(estimates[9] > estimates[0]);
});

test("KalmanFilter1D: uncertainty decreases with measurements", () => {
  const kf = new KalmanFilter1D({ processNoise: 0.001, measurementNoise: 1.0 });
  const initial = kf.getVariance();
  kf.update(5.0);
  const after1 = kf.getVariance();
  kf.update(5.0);
  const after2 = kf.getVariance();
  assert.ok(after1 < initial);
  assert.ok(after2 < after1);
});

test("KalmanFilterND: 2D position/velocity tracking", () => {
  // State: [pos, vel], Measurement: [pos]
  const F = [[1, 1], [0, 1]]; // constant velocity model
  const H = [[1, 0]];          // observe position
  const Q = [[0.01, 0], [0, 0.01]]; // process noise
  const R = [[1.0]];                  // measurement noise
  
  const kf = new KalmanFilterND(F, H, Q, R);
  
  // Object moving at velocity 2
  for (let t = 1; t <= 10; t++) {
    kf.update([t * 2.0 + (Math.random() - 0.5) * 0.5]);
  }
  
  const state = kf.getState();
  assert.ok(Math.abs(state[1] - 2) < 1.5, `Expected velocity ~2, got ${state[1]}`);
});
