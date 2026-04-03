import {
  getAgentContext,
  runWithAgentContext,
  type AgentContext,
} from './agent_context.js'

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
  await test('should return undefined when no context is set', async () => {
    assert(getAgentContext() === undefined, 'Expected undefined')
  })

  await test('should store and retrieve agent context', async () => {
    const context: AgentContext = {
      agentId: 'test-agent',
      agentType: 'subagent',
    }

    runWithAgentContext(context, () => {
      const ctx = getAgentContext()
      assert(ctx?.agentId === 'test-agent', 'Expected test-agent')
      assert(ctx?.agentType === 'subagent', 'Expected subagent')
    })
  })

  await test('should isolate contexts in nested calls', async () => {
    const outer: AgentContext = {
      agentId: 'outer',
      agentType: 'subagent',
    }
    const inner: AgentContext = {
      agentId: 'inner',
      agentType: 'teammate',
      agentName: 'inner-agent',
      teamName: 'test-team',
      parentSessionId: 'parent-123',
    }

    runWithAgentContext(outer, () => {
      assert(getAgentContext()?.agentId === 'outer', 'Expected outer')

      runWithAgentContext(inner, () => {
        assert(getAgentContext()?.agentId === 'inner', 'Expected inner')
      })

      assert(getAgentContext()?.agentId === 'outer', 'Expected outer again')
    })
  })

  await test('should work with async operations', async () => {
    const context: AgentContext = {
      agentId: 'async-agent',
      agentType: 'subagent',
    }

    await runWithAgentContext(context, async () => {
      await Promise.resolve()
      assert(getAgentContext()?.agentId === 'async-agent', 'Expected async-agent')
    })
  })

  console.log('✅ All tests passed')
})()
