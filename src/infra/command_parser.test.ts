import {
  CommandParser,
  type ParsedCommand,
} from './command_parser.js'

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
  await test('should parse simple command', async () => {
    const parser = new CommandParser()
    const result = parser.parse('help')

    assert(result.command === 'help', 'Expected help')
    assert(result.args.length === 0, 'Expected no args')
  })

  await test('should parse command with args', async () => {
    const parser = new CommandParser()
    const result = parser.parse('echo hello world')

    assert(result.command === 'echo', 'Expected echo')
    assert(result.args.length === 2, 'Expected 2 args')
    assert(result.args[0] === 'hello', 'Expected hello')
    assert(result.args[1] === 'world', 'Expected world')
  })

  await test('should parse command with flags', async () => {
    const parser = new CommandParser()
    const result = parser.parse('ls -la --color')

    assert(result.command === 'ls', 'Expected ls')
    assert(result.flags['-la'] === true, 'Expected -la flag')
    assert(result.flags['--color'] === true, 'Expected --color flag')
  })

  await test('should parse command with flag values', async () => {
    const parser = new CommandParser()
    const result = parser.parse('git commit -m "test message"')

    assert(result.command === 'git', 'Expected git')
    assert(result.args[0] === 'commit', 'Expected commit')
    assert(result.flags['-m'] === 'test message', 'Expected message')
  })

  await test('should handle quoted strings', async () => {
    const parser = new CommandParser()
    const result = parser.parse('echo "hello world"')

    assert(result.command === 'echo', 'Expected echo')
    assert(result.args[0] === 'hello world', 'Expected quoted string')
  })

  console.log('✅ All tests passed')
})()
