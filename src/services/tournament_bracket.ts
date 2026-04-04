/** Single-elimination tournament bracket generator */

export class TournamentBracket<T> {
  private rounds: Array<Array<[T, T]>> = [];
  private roundWinners: Array<Array<T | null>> = [];
  private readonly totalRounds: number;

  constructor(players: T[]) {
    // Pad to next power of 2
    const n = nextPowerOf2(players.length);
    const paddedPlayers = [...players];
    while (paddedPlayers.length < n) paddedPlayers.push(null as unknown as T);

    this.totalRounds = Math.log2(n);

    // Build round 1 matchups
    const round1: Array<[T, T]> = [];
    for (let i = 0; i < n; i += 2) {
      round1.push([paddedPlayers[i], paddedPlayers[i + 1]]);
    }
    this.rounds.push(round1);
    this.roundWinners.push(new Array(round1.length).fill(null));

    // Allocate subsequent rounds
    let matchCount = round1.length;
    while (matchCount > 1) {
      matchCount = Math.floor(matchCount / 2);
      this.rounds.push(new Array(matchCount).fill(null) as Array<[T, T]>);
      this.roundWinners.push(new Array(matchCount).fill(null));
    }
  }

  /** Get matchups for a given round (1-indexed) */
  getRound(round: number): Array<[T, T]> {
    return this.rounds[round - 1] ?? [];
  }

  /** Report winner of a specific match. round is 1-indexed, matchIndex is 0-indexed */
  reportResult(round: number, matchIndex: number, winner: T): void {
    this.roundWinners[round - 1][matchIndex] = winner;

    // If not the last round, advance winner to next round
    if (round < this.totalRounds) {
      const nextMatchIndex = Math.floor(matchIndex / 2);
      const isFirst = matchIndex % 2 === 0;
      const nextRound = this.rounds[round];

      const currentNext = nextRound[nextMatchIndex];
      if (currentNext === null) {
        if (isFirst) {
          nextRound[nextMatchIndex] = [winner, null as unknown as T];
        } else {
          nextRound[nextMatchIndex] = [null as unknown as T, winner];
        }
      } else {
        const pair = currentNext as [T, T];
        if (isFirst) {
          nextRound[nextMatchIndex] = [winner, pair[1]];
        } else {
          nextRound[nextMatchIndex] = [pair[0], winner];
        }
      }
    }
  }

  /** Get the champion (winner of the final match) */
  getChampion(): T | null {
    return this.roundWinners[this.totalRounds - 1][0];
  }

  /** Total number of rounds */
  getTotalRounds(): number {
    return this.totalRounds;
  }
}

function nextPowerOf2(n: number): number {
  let p = 1;
  while (p < n) p <<= 1;
  return p;
}
