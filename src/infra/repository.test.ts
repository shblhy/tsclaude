import { InMemoryRepository } from './repository';

async function test(name: string, fn: () => Promise<void>) {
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

interface User {
  id: string;
  name: string;
}

class UserRepository extends InMemoryRepository<User, string> {
  protected extractId(entity: User): string {
    return entity.id;
  }
}

async function main() {
  await test('should save and find by id', async () => {
    const repo = new UserRepository();
    const user = { id: '1', name: 'Alice' };
    await repo.save(user);
    const found = await repo.findById('1');
    assert(found !== null, 'User not found');
    assert(found.name === 'Alice', 'Wrong name');
  });

  await test('should return null for non-existent id', async () => {
    const repo = new UserRepository();
    const found = await repo.findById('999');
    assert(found === null, 'Should return null');
  });

  await test('should find all entities', async () => {
    const repo = new UserRepository();
    await repo.save({ id: '1', name: 'Alice' });
    await repo.save({ id: '2', name: 'Bob' });
    const all = await repo.findAll();
    assert(all.length === 2, 'Wrong count');
  });

  await test('should update existing entity', async () => {
    const repo = new UserRepository();
    await repo.save({ id: '1', name: 'Alice' });
    await repo.save({ id: '1', name: 'Alice Updated' });
    const found = await repo.findById('1');
    assert(found?.name === 'Alice Updated', 'Not updated');
  });

  await test('should delete entity', async () => {
    const repo = new UserRepository();
    await repo.save({ id: '1', name: 'Alice' });
    await repo.delete('1');
    const found = await repo.findById('1');
    assert(found === null, 'Should be deleted');
  });

  await test('should handle empty repository', async () => {
    const repo = new UserRepository();
    const all = await repo.findAll();
    assert(all.length === 0, 'Should be empty');
  });

  console.log('✅ All tests passed');
}

main();
