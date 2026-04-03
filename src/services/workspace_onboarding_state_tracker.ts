export interface OnboardingStep {
  id: string
  label: string
  completed?: boolean
}

export enum OnboardingStatus {
  NOT_STARTED = 'NOT_STARTED',
  IN_PROGRESS = 'IN_PROGRESS',
  COMPLETE = 'COMPLETE',
}

export class WorkspaceOnboardingStateTracker {
  private steps: Map<string, { id: string; label: string; completed: boolean }>

  constructor(steps: OnboardingStep[]) {
    this.steps = new Map(
      steps.map(s => [s.id, { id: s.id, label: s.label, completed: s.completed ?? false }])
    )
  }

  markComplete(id: string): void {
    const step = this.steps.get(id)
    if (step) step.completed = true
  }

  getStep(id: string): { id: string; label: string; completed: boolean } | undefined {
    const s = this.steps.get(id)
    return s ? { ...s } : undefined
  }

  allSteps(): { id: string; label: string; completed: boolean }[] {
    return [...this.steps.values()].map(s => ({ ...s }))
  }

  isComplete(): boolean {
    return [...this.steps.values()].every(s => s.completed)
  }

  completionPct(): number {
    const total = this.steps.size
    if (total === 0) return 100
    const done = [...this.steps.values()].filter(s => s.completed).length
    const pct = (done / total) * 100
    return Math.round(pct * 100) / 100
  }

  nextPendingStep(): { id: string; label: string; completed: boolean } | null {
    for (const step of this.steps.values()) {
      if (!step.completed) return { ...step }
    }
    return null
  }

  status(): OnboardingStatus {
    const done = [...this.steps.values()].filter(s => s.completed).length
    if (done === 0) return OnboardingStatus.NOT_STARTED
    if (done === this.steps.size) return OnboardingStatus.COMPLETE
    return OnboardingStatus.IN_PROGRESS
  }

  reset(): void {
    for (const step of this.steps.values()) {
      step.completed = false
    }
  }
}
