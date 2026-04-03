import { describe, it } from 'node:test'
import assert from 'node:assert/strict'
import { VoiceInputTranscriptProcessor, TranscriptSegment, ProcessedTranscript } from './voice_input_transcript_processor.ts'

describe('VoiceInputTranscriptProcessor', () => {
  it('returns empty transcript for empty input', () => {
    const proc = new VoiceInputTranscriptProcessor()
    const result = proc.process([])
    assert.equal(result.text, '')
    assert.equal(result.segments.length, 0)
  })

  it('concatenates segments into text', () => {
    const proc = new VoiceInputTranscriptProcessor()
    const segments: TranscriptSegment[] = [
      { text: 'Hello', confidence: 0.9, startMs: 0, endMs: 500 },
      { text: 'world', confidence: 0.8, startMs: 500, endMs: 1000 },
    ]
    const result = proc.process(segments)
    assert.equal(result.text, 'Hello world')
  })

  it('filters out low-confidence segments', () => {
    const proc = new VoiceInputTranscriptProcessor({ minConfidence: 0.7 })
    const segments: TranscriptSegment[] = [
      { text: 'Good', confidence: 0.9, startMs: 0, endMs: 300 },
      { text: 'ugh', confidence: 0.3, startMs: 300, endMs: 600 },
    ]
    const result = proc.process(segments)
    assert.ok(!result.text.includes('ugh'))
  })

  it('averageConfidence is mean of segment confidences', () => {
    const proc = new VoiceInputTranscriptProcessor()
    const segments: TranscriptSegment[] = [
      { text: 'A', confidence: 0.8, startMs: 0, endMs: 100 },
      { text: 'B', confidence: 0.6, startMs: 100, endMs: 200 },
    ]
    const result = proc.process(segments)
    assert.equal(result.averageConfidence, 0.7)
  })

  it('durationMs is endMs of last segment minus startMs of first', () => {
    const proc = new VoiceInputTranscriptProcessor()
    const segments: TranscriptSegment[] = [
      { text: 'Hello', confidence: 0.9, startMs: 100, endMs: 600 },
      { text: 'world', confidence: 0.8, startMs: 600, endMs: 1100 },
    ]
    const result = proc.process(segments)
    assert.equal(result.durationMs, 1000)
  })

  it('normalizes whitespace in final text', () => {
    const proc = new VoiceInputTranscriptProcessor()
    const segments: TranscriptSegment[] = [
      { text: '  Hello  ', confidence: 0.9, startMs: 0, endMs: 500 },
      { text: '  world  ', confidence: 0.9, startMs: 500, endMs: 1000 },
    ]
    const result = proc.process(segments)
    assert.equal(result.text, 'Hello world')
  })

  it('capitalizes first letter of transcript', () => {
    const proc = new VoiceInputTranscriptProcessor()
    const segments: TranscriptSegment[] = [
      { text: 'hello world', confidence: 0.9, startMs: 0, endMs: 500 },
    ]
    const result = proc.process(segments)
    assert.equal(result.text[0], 'H')
  })

  it('wordCount returns number of words in final text', () => {
    const proc = new VoiceInputTranscriptProcessor()
    const segments: TranscriptSegment[] = [
      { text: 'one two three', confidence: 0.9, startMs: 0, endMs: 1000 },
    ]
    const result = proc.process(segments)
    assert.equal(result.wordCount, 3)
  })

  it('isEmpty returns true for empty result', () => {
    const proc = new VoiceInputTranscriptProcessor()
    const result = proc.process([])
    assert.ok(result.isEmpty)
  })

  it('isEmpty returns false for non-empty result', () => {
    const proc = new VoiceInputTranscriptProcessor()
    const segments: TranscriptSegment[] = [
      { text: 'Hello', confidence: 0.9, startMs: 0, endMs: 500 },
    ]
    const result = proc.process(segments)
    assert.ok(!result.isEmpty)
  })
})
