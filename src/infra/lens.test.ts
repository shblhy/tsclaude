/**
 * Lens 测试
 *
 * 运行: npx tsx src/infra/lens.test.ts
 */

import { Lens } from './lens.js';

function assert(condition: boolean, message: string) {
  if (!condition) throw new Error(`Assertion failed: ${message}`);
}

interface Person {
  name: string;
  age: number;
  address: { city: string };
}

function testCreate() {
  const nameLens = Lens.create<Person, string>(
    p => p.name,
    (p, name) => ({ ...p, name })
  );

  const person = { name: 'Alice', age: 30, address: { city: 'NYC' } };
  assert(nameLens.get(person) === 'Alice', 'should get value');
  console.log('✓ testCreate');
}

function testGet() {
  const ageLens = Lens.create<Person, number>(
    p => p.age,
    (p, age) => ({ ...p, age })
  );

  const person = { name: 'Bob', age: 25, address: { city: 'LA' } };
  assert(ageLens.get(person) === 25, 'should get age');
  console.log('✓ testGet');
}

function testSet() {
  const nameLens = Lens.create<Person, string>(
    p => p.name,
    (p, name) => ({ ...p, name })
  );

  const person = { name: 'Alice', age: 30, address: { city: 'NYC' } };
  const updated = nameLens.set(person, 'Bob');
  assert(updated.name === 'Bob', 'should set new value');
  assert(updated.age === 30, 'should preserve other fields');
  console.log('✓ testSet');
}

function testModify() {
  const ageLens = Lens.create<Person, number>(
    p => p.age,
    (p, age) => ({ ...p, age })
  );

  const person = { name: 'Alice', age: 30, address: { city: 'NYC' } };
  const updated = ageLens.modify(person, age => age + 1);
  assert(updated.age === 31, 'should modify value');
  console.log('✓ testModify');
}

function testCompose() {
  const addressLens = Lens.create<Person, { city: string }>(
    p => p.address,
    (p, address) => ({ ...p, address })
  );

  const cityLens = Lens.create<{ city: string }, string>(
    a => a.city,
    (a, city) => ({ ...a, city })
  );

  const personCityLens = addressLens.compose(cityLens);

  const person = { name: 'Alice', age: 30, address: { city: 'NYC' } };
  assert(personCityLens.get(person) === 'NYC', 'should get nested value');

  const updated = personCityLens.set(person, 'LA');
  assert(updated.address.city === 'LA', 'should set nested value');
  console.log('✓ testCompose');
}

testCreate();
testGet();
testSet();
testModify();
testCompose();

console.log('✅ All tests passed');
