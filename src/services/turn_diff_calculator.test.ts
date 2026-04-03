import { describe, it } from 'node:test'
import assert from 'node:assert/strict'
import { TurnDiffCalculator, TurnMessage, TurnDiff } from './turn_diff_calculator.ts'

describe('TurnDiffCalculator', () => {
  it('returns empty diff for identical message lists', () => {
    const calc = new TurnDiffCalculator()
    const msgs: TurnMessage[] = [
      { role: 'user', content: 'Hello' },
      { role: 'assistant', content: 'Hi' },
    ]
    const diff = calc.diff(msgs, msgs)
    assert.equal(diff.added.length, 0)
    assert.equal(diff.removed.length, 0)
  })

  it('detects added messages', () => {
    const calc = new TurnDiffCalculator()
    const before: TurnMessage[] = [{ role: 'user', content: 'Hello' }]
    const after: TurnMessage[] = [
      { role: 'user', content: 'Hello' },
      { role: 'assistant', content: 'Hi' },
    ]
    const diff = calc.diff(before, after)
    assert.equal(diff.added.length, 1)
    assert.equal(diff.added[0].content, 'Hi')
    assert.equal(diff.removed.length, 0)
  })

  it('detects removed messages', () => {
    const calc = new TurnDiffCalculator()
    const before: TurnMessage[] = [
      { role: 'user', content: 'Hello' },
      { role: 'assistant', content: 'Goodbye' },
    ]
    const after: TurnMessage[] = [{ role: 'user', content: 'Hello' }]
    const diff = calc.diff(before, after)
    assert.equal(diff.removed.length, 1)
    assert.equal(diff.removed[0].content, 'Goodbye')
    assert.equal(diff.added.length, 0)
  })

  it('counts net change in turns', () => {
    const calc = new TurnDiffCalculator()
    const before: TurnMessage[] = [{ role: 'user', content: 'A' }]
    const after: TurnMessage[] = [
      { role: 'user', content: 'A' },
      { role: 'assistant', content: 'B' },
      { role: 'user', content: 'C' },
    ]
    const diff = calc.diff(before, after)
    assert.equal(diff.netChange, 2)
  })

  it('isEmpty returns true when no changes', () => {
    const calc = new TurnDiffCalculator()
    const msgs: TurnMessage[] = [{ role: 'user', content: 'X' }]
    const diff = calc.diff(msgs, msgs)
    assert.ok(diff.isEmpty)
  })

  it('isEmpty returns false when there are changes', () => {
    const calc = new TurnDiffCalculator()
    const before: TurnMessage[] = []
    const after: TurnMessage[] = [{ role: 'user', content: 'New' }]
    const diff = calc.diff(before, after)
    assert.ok(!diff.isEmpty)
  })

  it('summarize returns human-readable string', () => {
    const calc = new TurnDiffCalculator()
    const before: TurnMessage[] = [{ role: 'user', content: 'A' }]
    const after: TurnMessage[] = [
      { role: 'user', content: 'A' },
      { role: 'assistant', content: 'B' },
    ]
    const diff = calc.diff(before, after)
    const summary = calc.summarize(diff)
    assert.ok(summary.includes('+1'))
  })

  it('diffByRole counts adds per role', () => {
    const calc = new TurnDiffCalculator()
    const before: TurnMessage[] = []
    const after: TurnMessage[] = [
      { role: 'user', content: 'Hi' },
      { role: 'user', content: 'Bye' },
      { role: 'assistant', content: 'Hello' },
    ]
    const diff = calc.diff(before, after)
    assert.equal(diff.addedByRole.user, 2)
    assert.equal(diff.addedByRole.assistant, 1)
  })

  it('handles empty before list', () => {
    const calc = new TurnDiffCalculator()
    const after: TurnMessage[] = [{ role: 'user', content: 'First' }]
    const diff = calc.diff([], after)
    assert.equal(diff.added.length, 1)
    assert.equal(diff.netChange, 1)
  })

  it('handles empty after list', () => {
    const calc = new TurnDiffCalculator()
    const before: TurnMessage[] = [{ role: 'user', content: 'First' }]
    const diff = calc.diff(before, [])
    assert.equal(diff.removed.length, 1)
    assert.equal(diff.netChange, -1)
  })
})
