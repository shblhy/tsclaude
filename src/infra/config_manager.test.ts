import {
  ConfigManager,
  type Config,
} from './config_manager.js'

async function test(name: string, fn: () => Promise<void>) {
  try {
    await fn()
    console.log(`✓ ${name}`)
  } catch (e: any) {
    console.error(`✗ ${name}`)
    console.error(`  ${e.message}`)
    process.exit(1)
  }
}

function assert(condition: boolean, message: string) {
  if (!condition) throw new Error(message)
}

;(async () => {
  await test('should set and get config', async () => {
    const manager = new ConfigManager()
    manager.set('app.name', 'test-app')

    const value = manager.get('app.name')
    assert(value === 'test-app', 'Expected test-app')
  })

  await test('should support nested keys', async () => {
    const manager = new ConfigManager()
    manager.set('database.host', 'localhost')
    manager.set('database.port', 5432)

    assert(manager.get('database.host') === 'localhost', 'Expected localhost')
    assert(manager.get('database.port') === 5432, 'Expected 5432')
  })

  await test('should return default value', async () => {
    const manager = new ConfigManager()
    const value = manager.get('missing.key', 'default')

    assert(value === 'default', 'Expected default')
  })

  await test('should check if key exists', async () => {
    const manager = new ConfigManager()
    manager.set('key', 'value')

    assert(manager.has('key'), 'Expected key to exist')
    assert(!manager.has('missing'), 'Expected missing to not exist')
  })

  await test('should delete config', async () => {
    const manager = new ConfigManager()
    manager.set('temp', 'value')

    assert(manager.has('temp'), 'Expected temp to exist')
    manager.delete('temp')
    assert(!manager.has('temp'), 'Expected temp to be deleted')
  })

  await test('should get all config', async () => {
    const manager = new ConfigManager()
    manager.set('a', 1)
    manager.set('b', 2)

    const all = manager.getAll()
    assert(all.a === 1, 'Expected a=1')
    assert(all.b === 2, 'Expected b=2')
  })

  await test('should merge config', async () => {
    const manager = new ConfigManager()
    manager.set('a', 1)

    manager.merge({ b: 2, c: 3 })

    assert(manager.get('a') === 1, 'Expected a=1')
    assert(manager.get('b') === 2, 'Expected b=2')
    assert(manager.get('c') === 3, 'Expected c=3')
  })

  console.log('✅ All tests passed')
})()
