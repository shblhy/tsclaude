import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { simpsonIntegrate, simpsonAdaptive, gaussLegendre } from './simpson_integration.js';

describe('simpsonIntegrate', () => {
  it('integrates constant function', () => {
    const result = simpsonIntegrate((_x) => 3, 0, 4, 100);
    assert.ok(Math.abs(result - 12) < 1e-6);
  });

  it('integrates x^2 from 0 to 1 (= 1/3)', () => {
    const result = simpsonIntegrate((x) => x * x, 0, 1, 1000);
    assert.ok(Math.abs(result - 1 / 3) < 1e-6);
  });

  it('integrates sin(x) from 0 to pi (= 2)', () => {
    const result = simpsonIntegrate(Math.sin, 0, Math.PI, 1000);
    assert.ok(Math.abs(result - 2) < 1e-6);
  });

  it('integrates e^x from 0 to 1 (= e - 1)', () => {
    const result = simpsonIntegrate(Math.exp, 0, 1, 1000);
    assert.ok(Math.abs(result - (Math.E - 1)) < 1e-6);
  });
});

describe('simpsonAdaptive', () => {
  it('integrates x^3 from 0 to 2 (= 4)', () => {
    const result = simpsonAdaptive((x) => x * x * x, 0, 2);
    assert.ok(Math.abs(result - 4) < 1e-8);
  });

  it('integrates sqrt(x) from 0 to 4 (= 16/3)', () => {
    const result = simpsonAdaptive(Math.sqrt, 0, 4);
    assert.ok(Math.abs(result - 16 / 3) < 1e-6);
  });
});

describe('gaussLegendre', () => {
  it('integrates polynomial exactly', () => {
    // int x^4 from -1 to 1 = 2/5
    const result = gaussLegendre((x) => x * x * x * x, -1, 1);
    assert.ok(Math.abs(result - 0.4) < 1e-10);
  });

  it('integrates cos(x) from 0 to pi/2 (= 1)', () => {
    const result = gaussLegendre(Math.cos, 0, Math.PI / 2);
    assert.ok(Math.abs(result - 1) < 1e-8);
  });
});
