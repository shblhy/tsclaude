import { Lens } from './lens.js';

async function test(name: string, fn: () => void | Promise<void>) {
  try {
    await fn();
    console.log(`✓ ${name}`);
  } catch (e: any) {
    console.error(`✗ ${name}`);
    console.error(`  ${e.message}`);
    process.exit(1);
  }
}

function assert(condition: boolean, message: string) {
  if (!condition) throw new Error(message);
}

type Person = { name: string; age: number };
type Address = { street: string; city: string };
type User = { person: Person; address: Address };

async function runTests() {
  await test('should get value', () => {
    const nameLens = Lens.create<Person, string>(
      p => p.name,
      (p, name) => ({ ...p, name })
    );

    const person = { name: 'Alice', age: 30 };
    assert(nameLens.get(person) === 'Alice', 'Should be Alice');
  });

  await test('should set value', () => {
    const nameLens = Lens.create<Person, string>(
      p => p.name,
      (p, name) => ({ ...p, name })
    );

    const person = { name: 'Alice', age: 30 };
    const updated = nameLens.set(person, 'Bob');
    assert(updated.name === 'Bob', 'Should be Bob');
    assert(updated.age === 30, 'Age should remain 30');
  });

  await test('should modify value', () => {
    const ageLens = Lens.create<Person, number>(
      p => p.age,
      (p, age) => ({ ...p, age })
    );

    const person = { name: 'Alice', age: 30 };
    const updated = ageLens.modify(person, age => age + 1);
    assert(updated.age === 31, 'Should be 31');
  });

  await test('should compose lenses', () => {
    const personLens = Lens.create<User, Person>(
      u => u.person,
      (u, person) => ({ ...u, person })
    );

    const nameLens = Lens.create<Person, string>(
      p => p.name,
      (p, name) => ({ ...p, name })
    );

    const userNameLens = personLens.compose(nameLens);

    const user: User = {
      person: { name: 'Alice', age: 30 },
      address: { street: '123 Main', city: 'NYC' }
    };

    assert(userNameLens.get(user) === 'Alice', 'Should be Alice');

    const updated = userNameLens.set(user, 'Bob');
    assert(updated.person.name === 'Bob', 'Should be Bob');
    assert(updated.person.age === 30, 'Age should remain 30');
  });

  console.log('✅ All tests passed');
}

runTests();
