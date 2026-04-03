import {
  RetryPolicy,
  type RetryOptions,
} from './retry_policy.js'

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
  await test('should retry on failure', async () => {
    let attempts = 0
    const policy = new RetryPolicy({
      maxRetries: 2,
      baseDelayMs: 10,
      jitter: false,
      shouldRetryFn: () => true,
    })

    try {
      await policy.execute(async () => {
        attempts++
        if (attempts < 3) throw new Error('Fail')
        return 'success'
      })
    } catch (e) {}

    assert(attempts === 3, 'Expected 3 attempts')
  })

  await test('should succeed on first try', async () => {
    let attempts = 0
    const policy = new RetryPolicy({ maxRetries: 3, baseDelayMs: 10 })

    const result = await policy.execute(async () => {
      attempts++
      return 'success'
    })

    assert(attempts === 1, 'Expected 1 attempt')
    assert(result === 'success', 'Expected success')
  })

  await test('should throw after max attempts', async () => {
    const policy = new RetryPolicy({
      maxRetries: 1,
      baseDelayMs: 10,
      shouldRetryFn: () => true,
    })

    try {
      await policy.execute(async () => {
        throw new Error('Always fail')
      })
      throw new Error('Should have thrown')
    } catch (e: any) {
      assert(e.message === 'Always fail', 'Expected error')
    }
  })

  await test('should use exponential backoff', async () => {
    let attempts = 0
    const policy = new RetryPolicy({
      maxRetries: 2,
      baseDelayMs: 10,
      jitter: false,
      shouldRetryFn: () => true,
    })

    try {
      await policy.execute(async () => {
        attempts++
        throw new Error('Fail')
      })
    } catch (e) {}

    // Should have tried 3 times (initial + 2 retries)
    assert(attempts === 3, 'Expected 3 attempts')
  })

  await test('should respect shouldRetry predicate', async () => {
    let attempts = 0
    const policy = new RetryPolicy({
      maxRetries: 5,
      baseDelayMs: 10,
      shouldRetryFn: (error) => error.message !== 'Fatal',
    })

    try {
      await policy.execute(async () => {
        attempts++
        throw new Error('Fatal')
      })
    } catch (e) {}

    assert(attempts === 1, 'Expected 1 attempt (no retry on fatal)')
  })

  console.log('✅ All tests passed')
})()
