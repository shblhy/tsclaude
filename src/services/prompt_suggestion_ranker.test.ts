import { describe, it } from 'node:test'
import assert from 'node:assert/strict'
import { PromptSuggestionRanker, PromptSuggestion } from './prompt_suggestion_ranker.ts'

describe('PromptSuggestionRanker', () => {
  it('returns empty list when no suggestions', () => {
    const ranker = new PromptSuggestionRanker()
    assert.equal(ranker.rank([]).length, 0)
  })

  it('ranks single suggestion as first', () => {
    const ranker = new PromptSuggestionRanker()
    const suggestions: PromptSuggestion[] = [{ text: 'Help me write a test', score: 0.8 }]
    const ranked = ranker.rank(suggestions)
    assert.equal(ranked[0].text, 'Help me write a test')
  })

  it('sorts suggestions by score descending', () => {
    const ranker = new PromptSuggestionRanker()
    const suggestions: PromptSuggestion[] = [
      { text: 'Low', score: 0.3 },
      { text: 'High', score: 0.9 },
      { text: 'Mid', score: 0.6 },
    ]
    const ranked = ranker.rank(suggestions)
    assert.equal(ranked[0].text, 'High')
    assert.equal(ranked[1].text, 'Mid')
    assert.equal(ranked[2].text, 'Low')
  })

  it('boosts suggestions matching prefix query', () => {
    const ranker = new PromptSuggestionRanker()
    const suggestions: PromptSuggestion[] = [
      { text: 'Explain this code', score: 0.5 },
      { text: 'Fix the bug', score: 0.7 },
    ]
    const ranked = ranker.rank(suggestions, 'expl')
    assert.equal(ranked[0].text, 'Explain this code')
  })

  it('top(n) returns at most n results', () => {
    const ranker = new PromptSuggestionRanker()
    const suggestions: PromptSuggestion[] = [
      { text: 'A', score: 0.9 },
      { text: 'B', score: 0.8 },
      { text: 'C', score: 0.7 },
      { text: 'D', score: 0.6 },
    ]
    const top = ranker.top(suggestions, 2)
    assert.equal(top.length, 2)
    assert.equal(top[0].text, 'A')
  })

  it('recordUsed increases future score of used suggestion', () => {
    const ranker = new PromptSuggestionRanker()
    ranker.recordUsed('Fix the bug')
    const suggestions: PromptSuggestion[] = [
      { text: 'Fix the bug', score: 0.5 },
      { text: 'Explain code', score: 0.6 },
    ]
    const ranked = ranker.rank(suggestions)
    assert.equal(ranked[0].text, 'Fix the bug')
  })

  it('filterByMinScore removes low-score suggestions', () => {
    const ranker = new PromptSuggestionRanker()
    const suggestions: PromptSuggestion[] = [
      { text: 'A', score: 0.9 },
      { text: 'B', score: 0.2 },
    ]
    const filtered = ranker.filterByMinScore(suggestions, 0.5)
    assert.equal(filtered.length, 1)
    assert.equal(filtered[0].text, 'A')
  })

  it('deduplicate removes duplicate text entries', () => {
    const ranker = new PromptSuggestionRanker()
    const suggestions: PromptSuggestion[] = [
      { text: 'Hello', score: 0.8 },
      { text: 'Hello', score: 0.6 },
    ]
    const deduped = ranker.deduplicate(suggestions)
    assert.equal(deduped.length, 1)
  })

  it('deduplicate keeps higher-score duplicate', () => {
    const ranker = new PromptSuggestionRanker()
    const suggestions: PromptSuggestion[] = [
      { text: 'Hello', score: 0.6 },
      { text: 'Hello', score: 0.9 },
    ]
    const deduped = ranker.deduplicate(suggestions)
    assert.equal(deduped[0].score, 0.9)
  })

  it('boostedScore never exceeds 1.0', () => {
    const ranker = new PromptSuggestionRanker()
    ranker.recordUsed('Test')
    ranker.recordUsed('Test')
    ranker.recordUsed('Test')
    const suggestions: PromptSuggestion[] = [{ text: 'Test', score: 0.95 }]
    const ranked = ranker.rank(suggestions)
    assert.ok(ranked[0].score <= 1.0)
  })
})
