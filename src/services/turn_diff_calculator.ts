export interface TurnMessage {
  role: 'user' | 'assistant' | 'system'
  content: string
}

export interface TurnDiff {
  added: TurnMessage[]
  removed: TurnMessage[]
  netChange: number
  isEmpty: boolean
  addedByRole: Record<string, number>
}

export class TurnDiffCalculator {
  diff(before: TurnMessage[], after: TurnMessage[]): TurnDiff {
    const added: TurnMessage[] = []
    const removed: TurnMessage[] = []

    const afterCopy = [...after]
    for (const msg of before) {
      const idx = afterCopy.findIndex(m => m.role === msg.role && m.content === msg.content)
      if (idx === -1) {
        removed.push(msg)
      } else {
        afterCopy.splice(idx, 1)
      }
    }
    for (const msg of afterCopy) {
      added.push(msg)
    }

    const addedByRole: Record<string, number> = {}
    for (const msg of added) {
      addedByRole[msg.role] = (addedByRole[msg.role] ?? 0) + 1
    }

    return {
      added,
      removed,
      netChange: added.length - removed.length,
      isEmpty: added.length === 0 && removed.length === 0,
      addedByRole,
    }
  }

  summarize(diff: TurnDiff): string {
    const parts: string[] = []
    if (diff.added.length > 0) parts.push(`+${diff.added.length}`)
    if (diff.removed.length > 0) parts.push(`-${diff.removed.length}`)
    if (parts.length === 0) return 'no changes'
    return `turn diff: ${parts.join(', ')}`
  }
}
