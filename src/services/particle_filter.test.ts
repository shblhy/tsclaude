import { strict as assert } from "node:assert";
import { test } from "node:test";
import { ParticleFilter } from "./particle_filter.js";

test("ParticleFilter: tracks constant signal", () => {
  const pf = new ParticleFilter({
    numParticles: 200,
    processNoise: 0.1,
    measurementNoise: 1.0,
    initialState: 5.0,
    initialSpread: 0.1,
  });

  // Observe constant value 5.0 several times
  for (let i = 0; i < 20; i++) {
    pf.update(5.0);
  }
  
  const estimate = pf.getEstimate();
  assert.ok(Math.abs(estimate - 5.0) < 0.5, `Expected ~5, got ${estimate}`);
});

test("ParticleFilter: converges from diffuse prior", () => {
  const pf = new ParticleFilter({
    numParticles: 500,
    processNoise: 0.05,
    measurementNoise: 0.5,
    initialState: 0,
    initialSpread: 5.0,
  });

  // True state is 3.0
  for (let i = 0; i < 30; i++) {
    pf.update(3.0 + (Math.random() - 0.5) * 0.5);
  }
  
  const estimate = pf.getEstimate();
  assert.ok(Math.abs(estimate - 3.0) < 1.0, `Expected ~3, got ${estimate}`);
});

test("ParticleFilter: effective sample size decreases without resampling", () => {
  const pf = new ParticleFilter({
    numParticles: 100,
    processNoise: 0.1,
    measurementNoise: 0.1,
    initialState: 0,
    initialSpread: 10.0,
    resampleThreshold: 0, // disable auto-resample
  });

  const essBefore = pf.getESS();
  pf.update(0.0);
  const essAfter = pf.getESS();
  // ESS should decrease after observation without resampling from diffuse prior
  assert.ok(essAfter <= essBefore);
});
