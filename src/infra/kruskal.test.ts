import { Kruskal } from './kruskal.js';

function assert(condition: boolean, message: string) {
  if (!condition) throw new Error(`Assertion failed: ${message}`);
}

function testFindMST() {
  const edges = [
    { from: 'A', to: 'B', weight: 4 },
    { from: 'A', to: 'C', weight: 2 },
    { from: 'B', to: 'C', weight: 1 },
    { from: 'B', to: 'D', weight: 5 },
    { from: 'C', to: 'D', weight: 3 },
  ];

  const mst = Kruskal.findMST(edges);
  assert(mst.length === 3, 'MST should have 3 edges for 4 nodes');
  console.log('✓ testFindMST');
}

function testGetMSTWeight() {
  const edges = [
    { from: 'A', to: 'B', weight: 4 },
    { from: 'A', to: 'C', weight: 2 },
    { from: 'B', to: 'C', weight: 1 },
  ];

  const weight = Kruskal.getMSTWeight(edges);
  assert(weight === 3, 'MST weight should be 3 (1+2)');
  console.log('✓ testGetMSTWeight');
}

testFindMST();
testGetMSTWeight();
console.log('✅ All tests passed');
