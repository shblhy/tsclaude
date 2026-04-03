import { describe, it } from 'node:test'
import assert from 'node:assert/strict'
import { MemoryExtractionEngine, ExtractedMemory, MemoryKind } from './memory_extraction_engine.ts'

describe('MemoryExtractionEngine', () => {
  it('extracts no memories from empty text', () => {
    const engine = new MemoryExtractionEngine()
    const memories = engine.extract('')
    assert.equal(memories.length, 0)
  })

  it('extracts PREFERENCE memory from user preference statement', () => {
    const engine = new MemoryExtractionEngine()
    const memories = engine.extract('I prefer TypeScript over JavaScript')
    assert.ok(memories.some(m => m.kind === MemoryKind.PREFERENCE))
  })

  it('extracts FACT memory from declarative statement', () => {
    const engine = new MemoryExtractionEngine()
    const memories = engine.extract('My name is Alice and I work at Acme Corp')
    assert.ok(memories.some(m => m.kind === MemoryKind.FACT))
  })

  it('extracts INSTRUCTION memory from command/instruction text', () => {
    const engine = new MemoryExtractionEngine()
    const memories = engine.extract('Always use 2-space indentation in all files')
    assert.ok(memories.some(m => m.kind === MemoryKind.INSTRUCTION))
  })

  it('assigns confidence score between 0 and 1', () => {
    const engine = new MemoryExtractionEngine()
    const memories = engine.extract('I always use dark mode')
    for (const m of memories) {
      assert.ok(m.confidence >= 0 && m.confidence <= 1)
    }
  })

  it('assigns text to extracted memory', () => {
    const engine = new MemoryExtractionEngine()
    const memories = engine.extract('I prefer Python')
    assert.ok(memories.length > 0)
    assert.ok(memories[0].text.length > 0)
  })

  it('deduplicates identical memories', () => {
    const engine = new MemoryExtractionEngine()
    engine.extract('I prefer TypeScript')
    const second = engine.extract('I prefer TypeScript')
    const all = engine.allMemories()
    const texts = all.map(m => m.text)
    const unique = new Set(texts)
    assert.equal(unique.size, all.length)
  })

  it('allMemories returns accumulated memories', () => {
    const engine = new MemoryExtractionEngine()
    engine.extract('I prefer dark mode')
    engine.extract('My project uses Node.js')
    const all = engine.allMemories()
    assert.ok(all.length >= 2)
  })

  it('filterByKind returns only matching memories', () => {
    const engine = new MemoryExtractionEngine()
    engine.extract('Always use tabs')
    engine.extract('My name is Bob')
    const instructions = engine.filterByKind(MemoryKind.INSTRUCTION)
    assert.ok(instructions.every(m => m.kind === MemoryKind.INSTRUCTION))
  })

  it('clear removes all stored memories', () => {
    const engine = new MemoryExtractionEngine()
    engine.extract('I prefer dark mode')
    engine.clear()
    assert.equal(engine.allMemories().length, 0)
  })

  it('topMemories returns highest confidence memories', () => {
    const engine = new MemoryExtractionEngine()
    engine.extract('Always use 2 spaces for indentation in TypeScript')
    engine.extract('My name is Alice')
    const top = engine.topMemories(1)
    assert.equal(top.length, 1)
  })
})
