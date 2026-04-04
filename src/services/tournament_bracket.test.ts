import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { TournamentBracket } from './tournament_bracket.js';

describe('TournamentBracket', () => {
  it('generates single-elimination bracket for 4 players', () => {
    const bracket = new TournamentBracket(['A', 'B', 'C', 'D']);
    const round1 = bracket.getRound(1);
    assert.equal(round1.length, 2);
    assert.deepEqual(round1[0], ['A', 'B']);
    assert.deepEqual(round1[1], ['C', 'D']);
  });

  it('advances winner to next round', () => {
    const bracket = new TournamentBracket(['A', 'B', 'C', 'D']);
    bracket.reportResult(1, 0, 'A');
    bracket.reportResult(1, 1, 'C');
    const round2 = bracket.getRound(2);
    assert.deepEqual(round2[0], ['A', 'C']);
  });

  it('determines champion after all rounds', () => {
    const bracket = new TournamentBracket(['A', 'B', 'C', 'D']);
    bracket.reportResult(1, 0, 'A');
    bracket.reportResult(1, 1, 'C');
    bracket.reportResult(2, 0, 'A');
    assert.equal(bracket.getChampion(), 'A');
  });

  it('handles 8-player bracket with 3 rounds', () => {
    const players = ['P1','P2','P3','P4','P5','P6','P7','P8'];
    const bracket = new TournamentBracket(players);
    assert.equal(bracket.getTotalRounds(), 3);
    assert.equal(bracket.getRound(1).length, 4);
  });
});
