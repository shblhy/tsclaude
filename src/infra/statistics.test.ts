import { Statistics } from './statistics.js';

function assert(condition: boolean, message: string) {
  if (!condition) throw new Error(`Assertion failed: ${message}`);
}

function close(a: number, b: number, epsilon = 0.001): boolean {
  return Math.abs(a - b) < epsilon;
}

function testMean() {
  assert(Statistics.mean([1, 2, 3, 4, 5]) === 3, 'should calculate mean');
  console.log('✓ testMean');
}

function testMedian() {
  assert(Statistics.median([1, 2, 3, 4, 5]) === 3, 'should calculate median (odd)');
  assert(Statistics.median([1, 2, 3, 4]) === 2.5, 'should calculate median (even)');
  console.log('✓ testMedian');
}

function testVariance() {
  const result = Statistics.variance([2, 4, 4, 4, 5, 5, 7, 9]);
  assert(close(result, 4), 'should calculate variance');
  console.log('✓ testVariance');
}

function testStandardDeviation() {
  const result = Statistics.standardDeviation([2, 4, 4, 4, 5, 5, 7, 9]);
  assert(close(result, 2), 'should calculate standard deviation');
  console.log('✓ testStandardDeviation');
}

testMean();
testMedian();
testVariance();
testStandardDeviation();
console.log('✅ All tests passed');
