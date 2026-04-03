import {
  PluginSystem,
  type Plugin,
  type PluginContext,
} from './plugin_system.js'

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
  await test('should register and load plugin', async () => {
    const system = new PluginSystem()
    const plugin: Plugin = {
      name: 'test-plugin',
      version: '1.0.0',
      load: async () => {},
    }

    system.register(plugin)
    await system.load('test-plugin')

    assert(system.isLoaded('test-plugin'), 'Expected plugin to be loaded')
  })

  await test('should pass context to plugin', async () => {
    const system = new PluginSystem()
    let receivedContext: PluginContext | null = null

    const plugin: Plugin = {
      name: 'ctx-plugin',
      version: '1.0.0',
      load: async (ctx) => {
        receivedContext = ctx
      },
    }

    system.register(plugin)
    await system.load('ctx-plugin')

    assert(receivedContext !== null, 'Expected context')
    assert(receivedContext?.pluginName === 'ctx-plugin', 'Expected plugin name')
  })

  await test('should unload plugin', async () => {
    const system = new PluginSystem()
    let unloaded = false

    const plugin: Plugin = {
      name: 'unload-plugin',
      version: '1.0.0',
      load: async () => {},
      unload: async () => {
        unloaded = true
      },
    }

    system.register(plugin)
    await system.load('unload-plugin')
    await system.unload('unload-plugin')

    assert(unloaded, 'Expected unload to be called')
    assert(!system.isLoaded('unload-plugin'), 'Expected plugin to be unloaded')
  })

  await test('should list all plugins', async () => {
    const system = new PluginSystem()

    system.register({
      name: 'plugin1',
      version: '1.0.0',
      load: async () => {},
    })

    system.register({
      name: 'plugin2',
      version: '1.0.0',
      load: async () => {},
    })

    const plugins = system.list()
    assert(plugins.length === 2, 'Expected 2 plugins')
  })

  await test('should prevent duplicate registration', async () => {
    const system = new PluginSystem()
    const plugin: Plugin = {
      name: 'dup',
      version: '1.0.0',
      load: async () => {},
    }

    system.register(plugin)

    try {
      system.register(plugin)
      throw new Error('Should have thrown')
    } catch (e: any) {
      assert(e.message.includes('already registered'), 'Expected error')
    }
  })

  console.log('✅ All tests passed')
})()
