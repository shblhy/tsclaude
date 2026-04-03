import {
  ToolRegistry,
  type Tool,
  type ToolExecutionContext,
} from './tool_registry.js'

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
  await test('should register and get tool', async () => {
    const registry = new ToolRegistry()
    const tool: Tool = {
      name: 'test-tool',
      description: 'A test tool',
      execute: async () => ({ success: true }),
    }

    registry.register(tool)
    const retrieved = registry.get('test-tool')
    assert(retrieved?.name === 'test-tool', 'Expected test-tool')
  })

  await test('should list all tools', async () => {
    const registry = new ToolRegistry()
    registry.register({
      name: 'tool1',
      description: 'Tool 1',
      execute: async () => ({}),
    })
    registry.register({
      name: 'tool2',
      description: 'Tool 2',
      execute: async () => ({}),
    })

    const tools = registry.list()
    assert(tools.length === 2, 'Expected 2 tools')
  })

  await test('should execute tool', async () => {
    const registry = new ToolRegistry()
    registry.register({
      name: 'echo',
      description: 'Echo tool',
      execute: async (ctx) => ({ message: ctx.input.text }),
    })

    const result = await registry.execute('echo', { text: 'hello' })
    assert(result.message === 'hello', 'Expected hello')
  })

  await test('should throw on duplicate registration', async () => {
    const registry = new ToolRegistry()
    const tool: Tool = {
      name: 'dup',
      description: 'Duplicate',
      execute: async () => ({}),
    }

    registry.register(tool)
    try {
      registry.register(tool)
      throw new Error('Should have thrown')
    } catch (e: any) {
      assert(e.message.includes('already registered'), 'Expected error message')
    }
  })

  console.log('✅ All tests passed')
})()
