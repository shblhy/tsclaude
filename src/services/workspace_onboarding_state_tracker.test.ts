import { describe, it } from 'node:test'
import assert from 'node:assert/strict'
import { WorkspaceOnboardingStateTracker, OnboardingStep, OnboardingStatus } from './workspace_onboarding_state_tracker.ts'

describe('WorkspaceOnboardingStateTracker', () => {
  const defaultSteps: OnboardingStep[] = [
    { id: 'api-key', label: 'Configure API key' },
    { id: 'first-prompt', label: 'Send first prompt' },
    { id: 'tool-use', label: 'Use a tool' },
  ]

  it('starts with all steps incomplete', () => {
    const tracker = new WorkspaceOnboardingStateTracker(defaultSteps)
    assert.ok(tracker.allSteps().every(s => !s.completed))
  })

  it('isComplete returns false when steps remain', () => {
    const tracker = new WorkspaceOnboardingStateTracker(defaultSteps)
    assert.ok(!tracker.isComplete())
  })

  it('markComplete completes a step', () => {
    const tracker = new WorkspaceOnboardingStateTracker(defaultSteps)
    tracker.markComplete('api-key')
    const step = tracker.getStep('api-key')
    assert.ok(step?.completed)
  })

  it('isComplete returns true when all steps done', () => {
    const tracker = new WorkspaceOnboardingStateTracker(defaultSteps)
    tracker.markComplete('api-key')
    tracker.markComplete('first-prompt')
    tracker.markComplete('tool-use')
    assert.ok(tracker.isComplete())
  })

  it('completionPct returns 0 initially', () => {
    const tracker = new WorkspaceOnboardingStateTracker(defaultSteps)
    assert.equal(tracker.completionPct(), 0)
  })

  it('completionPct returns correct percentage after some steps', () => {
    const tracker = new WorkspaceOnboardingStateTracker(defaultSteps)
    tracker.markComplete('api-key')
    assert.ok(Math.abs(tracker.completionPct() - 33.33) < 1)
  })

  it('completionPct returns 100 when all done', () => {
    const tracker = new WorkspaceOnboardingStateTracker(defaultSteps)
    for (const step of defaultSteps) tracker.markComplete(step.id)
    assert.equal(tracker.completionPct(), 100)
  })

  it('nextPendingStep returns first incomplete step', () => {
    const tracker = new WorkspaceOnboardingStateTracker(defaultSteps)
    tracker.markComplete('api-key')
    const next = tracker.nextPendingStep()
    assert.equal(next?.id, 'first-prompt')
  })

  it('nextPendingStep returns null when all complete', () => {
    const tracker = new WorkspaceOnboardingStateTracker(defaultSteps)
    for (const step of defaultSteps) tracker.markComplete(step.id)
    assert.equal(tracker.nextPendingStep(), null)
  })

  it('status returns IN_PROGRESS when some steps complete', () => {
    const tracker = new WorkspaceOnboardingStateTracker(defaultSteps)
    tracker.markComplete('api-key')
    assert.equal(tracker.status(), OnboardingStatus.IN_PROGRESS)
  })

  it('status returns COMPLETE when all steps done', () => {
    const tracker = new WorkspaceOnboardingStateTracker(defaultSteps)
    for (const step of defaultSteps) tracker.markComplete(step.id)
    assert.equal(tracker.status(), OnboardingStatus.COMPLETE)
  })

  it('status returns NOT_STARTED when no steps complete', () => {
    const tracker = new WorkspaceOnboardingStateTracker(defaultSteps)
    assert.equal(tracker.status(), OnboardingStatus.NOT_STARTED)
  })

  it('reset marks all steps as incomplete', () => {
    const tracker = new WorkspaceOnboardingStateTracker(defaultSteps)
    for (const step of defaultSteps) tracker.markComplete(step.id)
    tracker.reset()
    assert.ok(!tracker.isComplete())
    assert.equal(tracker.status(), OnboardingStatus.NOT_STARTED)
  })
})
