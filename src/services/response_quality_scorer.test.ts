import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import {
  ResponseQualityScorer,
  scoreResponseQuality,
  type QualityScore,
} from './response_quality_scorer.ts';

describe('scoreResponseQuality', () => {
  it('returns a score with all required fields', () => {
    const score = scoreResponseQuality('Hello! Here is the answer.', 'What is 2+2?');
    assert.ok(typeof score.overall === 'number');
    assert.ok(typeof score.relevance === 'number');
    assert.ok(typeof score.length === 'number');
    assert.ok(typeof score.hasCode === 'boolean');
    assert.ok(typeof score.hasStructure === 'boolean');
  });

  it('scores overall between 0 and 1', () => {
    const score = scoreResponseQuality('answer', 'question');
    assert.ok(score.overall >= 0 && score.overall <= 1);
  });

  it('scores empty response poorly', () => {
    const score = scoreResponseQuality('', 'What is the answer?');
    assert.ok(score.overall < 0.3);
  });

  it('scores very short response lower than detailed response', () => {
    const short = scoreResponseQuality('yes', 'Explain how TCP works in detail');
    const detailed = scoreResponseQuality(
      'TCP (Transmission Control Protocol) is a connection-oriented protocol. It ensures reliable data transmission through a three-way handshake and acknowledgment mechanism.',
      'Explain how TCP works in detail',
    );
    assert.ok(detailed.overall > short.overall);
  });

  it('detects code blocks', () => {
    const withCode = scoreResponseQuality('Here is an example:\n```js\nconsole.log("hi");\n```', 'show me code');
    assert.equal(withCode.hasCode, true);
  });

  it('detects no code when absent', () => {
    const withoutCode = scoreResponseQuality('This is plain text without any code blocks.', 'explain');
    assert.equal(withoutCode.hasCode, false);
  });

  it('detects structured response with headers', () => {
    const structured = scoreResponseQuality('## Overview\nSome text\n## Details\nMore text', 'describe');
    assert.equal(structured.hasStructure, true);
  });

  it('detects structured response with bullet points', () => {
    const structured = scoreResponseQuality('Here are the steps:\n- Step 1\n- Step 2\n- Step 3', 'list');
    assert.equal(structured.hasStructure, true);
  });
});

describe('ResponseQualityScorer', () => {
  it('tracks multiple responses', () => {
    const scorer = new ResponseQualityScorer();
    scorer.record('Short', 'question');
    scorer.record('A longer and more detailed response to the question.', 'question');
    assert.equal(scorer.count(), 2);
  });

  it('computes average score', () => {
    const scorer = new ResponseQualityScorer();
    scorer.record('Good detailed answer explaining everything clearly.', 'question');
    scorer.record('ok', 'question');
    const avg = scorer.averageScore();
    assert.ok(avg >= 0 && avg <= 1);
  });

  it('returns 0 average for no recordings', () => {
    const scorer = new ResponseQualityScorer();
    assert.equal(scorer.averageScore(), 0);
  });

  it('identifies lowest quality response', () => {
    const scorer = new ResponseQualityScorer();
    scorer.record('', 'question');
    scorer.record('A detailed and comprehensive answer that covers all aspects.', 'question');
    const lowest = scorer.lowestScore();
    assert.ok(lowest !== null);
    assert.ok(lowest!.overall < 0.5);
  });

  it('reset clears all records', () => {
    const scorer = new ResponseQualityScorer();
    scorer.record('answer', 'question');
    scorer.reset();
    assert.equal(scorer.count(), 0);
    assert.equal(scorer.averageScore(), 0);
  });
});
