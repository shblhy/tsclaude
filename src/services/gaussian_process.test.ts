import { strict as assert } from "node:assert";
import { test } from "node:test";
import { GaussianProcess } from "./gaussian_process.js";

test("GaussianProcess: predicts training points exactly (low noise)", () => {
  const gp = new GaussianProcess({ noiseVar: 1e-6, lengthScale: 1.0, signalVar: 1.0 });
  const X = [0, 1, 2, 3];
  const y = [0, 1, 4, 9]; // y = x^2
  gp.fit(X, y);
  
  for (let i = 0; i < X.length; i++) {
    const pred = gp.predict(X[i]);
    assert.ok(Math.abs(pred.mean - y[i]) < 0.1, `At x=${X[i]} expected ~${y[i]} got ${pred.mean}`);
  }
});

test("GaussianProcess: uncertainty increases away from data", () => {
  const gp = new GaussianProcess({ noiseVar: 1e-4, lengthScale: 1.0, signalVar: 1.0 });
  gp.fit([0, 1], [0, 1]);
  
  const nearData = gp.predict(0.5);
  const farData = gp.predict(10);
  
  assert.ok(farData.variance > nearData.variance, "Uncertainty should increase far from data");
});

test("GaussianProcess: constant function", () => {
  const gp = new GaussianProcess({ noiseVar: 1e-6, lengthScale: 1.0, signalVar: 1.0 });
  gp.fit([1, 2, 3, 4], [5, 5, 5, 5]);
  
  const pred = gp.predict(2.5);
  assert.ok(Math.abs(pred.mean - 5) < 0.5);
});
