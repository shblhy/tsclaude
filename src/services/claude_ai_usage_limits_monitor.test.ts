import { describe, it } from 'node:test'
import assert from 'node:assert/strict'
import { ClaudeAiUsageLimitsMonitor, UsageLimitStatus } from './claude_ai_usage_limits_monitor.ts'

describe('ClaudeAiUsageLimitsMonitor', () => {
  it('starts with no limits hit', () => {
    const monitor = new ClaudeAiUsageLimitsMonitor()
    assert.ok(!monitor.isLimitHit())
  })

  it('records daily token usage', () => {
    const monitor = new ClaudeAiUsageLimitsMonitor({ dailyTokenLimit: 1000 })
    monitor.recordTokens(500)
    assert.equal(monitor.dailyTokensUsed(), 500)
  })

  it('detects daily token limit exceeded', () => {
    const monitor = new ClaudeAiUsageLimitsMonitor({ dailyTokenLimit: 100 })
    monitor.recordTokens(150)
    assert.ok(monitor.isLimitHit())
  })

  it('reports status as WITHIN_LIMIT when below threshold', () => {
    const monitor = new ClaudeAiUsageLimitsMonitor({ dailyTokenLimit: 1000 })
    monitor.recordTokens(200)
    assert.equal(monitor.status(), UsageLimitStatus.WITHIN_LIMIT)
  })

  it('reports status as NEAR_LIMIT when above 80%', () => {
    const monitor = new ClaudeAiUsageLimitsMonitor({ dailyTokenLimit: 1000 })
    monitor.recordTokens(850)
    assert.equal(monitor.status(), UsageLimitStatus.NEAR_LIMIT)
  })

  it('reports status as LIMIT_HIT when over limit', () => {
    const monitor = new ClaudeAiUsageLimitsMonitor({ dailyTokenLimit: 100 })
    monitor.recordTokens(120)
    assert.equal(monitor.status(), UsageLimitStatus.LIMIT_HIT)
  })

  it('usagePct returns correct percentage', () => {
    const monitor = new ClaudeAiUsageLimitsMonitor({ dailyTokenLimit: 200 })
    monitor.recordTokens(100)
    assert.equal(monitor.usagePct(), 50)
  })

  it('remainingTokens returns correct value', () => {
    const monitor = new ClaudeAiUsageLimitsMonitor({ dailyTokenLimit: 500 })
    monitor.recordTokens(200)
    assert.equal(monitor.remainingTokens(), 300)
  })

  it('remainingTokens returns 0 when over limit', () => {
    const monitor = new ClaudeAiUsageLimitsMonitor({ dailyTokenLimit: 100 })
    monitor.recordTokens(200)
    assert.equal(monitor.remainingTokens(), 0)
  })

  it('reset clears usage counter', () => {
    const monitor = new ClaudeAiUsageLimitsMonitor({ dailyTokenLimit: 1000 })
    monitor.recordTokens(500)
    monitor.reset()
    assert.equal(monitor.dailyTokensUsed(), 0)
    assert.ok(!monitor.isLimitHit())
  })

  it('fires onLimitHit callback when limit exceeded', () => {
    let fired = false
    const monitor = new ClaudeAiUsageLimitsMonitor({ dailyTokenLimit: 100 })
    monitor.onLimitHit(() => { fired = true })
    monitor.recordTokens(101)
    assert.ok(fired)
  })

  it('does not fire onLimitHit twice', () => {
    let count = 0
    const monitor = new ClaudeAiUsageLimitsMonitor({ dailyTokenLimit: 100 })
    monitor.onLimitHit(() => { count++ })
    monitor.recordTokens(101)
    monitor.recordTokens(10)
    assert.equal(count, 1)
  })

  it('recordRequests tracks request count', () => {
    const monitor = new ClaudeAiUsageLimitsMonitor({ dailyRequestLimit: 5 })
    monitor.recordRequests(3)
    assert.equal(monitor.dailyRequestsUsed(), 3)
  })

  it('detects daily request limit exceeded', () => {
    const monitor = new ClaudeAiUsageLimitsMonitor({ dailyRequestLimit: 5 })
    monitor.recordRequests(6)
    assert.ok(monitor.isLimitHit())
  })
})
