import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { MetropolisHastings } from "./metropolis_hastings.js";

describe("MetropolisHastings", () => {
  it("samples from standard normal distribution", () => {
    const mh = new MetropolisHastings({ stepSize: 0.5, burnIn: 1000 });
    const samples = mh.sample(
      0,
      (x: number) => -0.5 * x * x, // log of standard normal (unnormalized)
      (x: number) => x + (Math.random() - 0.5) * 0.8,
      5000
    );
    assert.equal(samples.length, 5000);
    const mean = samples.reduce((a, b) => a + b, 0) / samples.length;
    const variance = samples.reduce((a, b) => a + b*b, 0) / samples.length - mean*mean;
    assert.ok(Math.abs(mean) < 0.3, `mean=${mean} too far from 0`);
    assert.ok(Math.abs(variance - 1) < 0.5, `variance=${variance} too far from 1`);
  });

  it("samples from uniform [0,1]", () => {
    const mh = new MetropolisHastings({ stepSize: 0.1, burnIn: 500 });
    const samples = mh.sample(
      0.5,
      (x: number) => (x >= 0 && x <= 1) ? 0 : -Infinity,
      (x: number) => x + (Math.random() - 0.5) * 0.2,
      2000
    );
    assert.ok(samples.every(x => x >= 0 && x <= 1));
    const mean = samples.reduce((a, b) => a + b, 0) / samples.length;
    assert.ok(Math.abs(mean - 0.5) < 0.1, `mean=${mean}`);
  });

  it("returns correct sample count", () => {
    const mh = new MetropolisHastings({ stepSize: 0.5, burnIn: 100 });
    const samples = mh.sample(0, (x: number) => -x*x, (x: number) => x + 0.1, 500);
    assert.equal(samples.length, 500);
  });

  it("tracks acceptance rate", () => {
    const mh = new MetropolisHastings({ stepSize: 0.5, burnIn: 100 });
    mh.sample(0, (x: number) => -x*x, (x: number) => x + (Math.random()-0.5), 1000);
    const rate = mh.acceptanceRate;
    assert.ok(rate > 0 && rate <= 1, `rate=${rate}`);
  });

  it("handles multivariate sampling", () => {
    const mh = new MetropolisHastings({ stepSize: 0.3, burnIn: 500 });
    const samples = mh.sample(
      [0, 0],
      (x: number[]) => -0.5 * (x[0]*x[0] + x[1]*x[1]),
      (x: number[]) => [x[0]+(Math.random()-0.5)*0.5, x[1]+(Math.random()-0.5)*0.5],
      3000
    );
    const meanX = samples.reduce((a: number, b: number[]) => a + b[0], 0) / samples.length;
    const meanY = samples.reduce((a: number, b: number[]) => a + b[1], 0) / samples.length;
    assert.ok(Math.abs(meanX) < 0.5, `meanX=${meanX}`);
    assert.ok(Math.abs(meanY) < 0.5, `meanY=${meanY}`);
  });
});
