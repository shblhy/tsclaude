/**
 * Gale-Shapley Deferred Acceptance Algorithm for stable matching.
 * Proposer-optimal: produces matching best for proposers.
 * O(n^2) time complexity.
 */

/**
 * Run deferred acceptance (proposer-proposing).
 * @param proposerPrefs - proposerPrefs[i] = ordered list of acceptor indices (most preferred first)
 * @param acceptorPrefs - acceptorPrefs[j] = ordered list of proposer indices (most preferred first)
 * @returns matching[i] = acceptor matched to proposer i
 */
export function deferredAcceptance(
  proposerPrefs: number[][],
  acceptorPrefs: number[][]
): number[] {
  const n = proposerPrefs.length;
  
  // Build acceptor rank lookup: acceptorRank[j][i] = rank of proposer i for acceptor j
  const acceptorRank: number[][] = acceptorPrefs.map((prefs) => {
    const rank = Array(n).fill(0);
    prefs.forEach((proposer, r) => { rank[proposer] = r; });
    return rank;
  });

  const matching = Array(n).fill(-1);   // matching[proposer] = acceptor
  const acceptorMatch = Array(n).fill(-1); // acceptorMatch[acceptor] = proposer
  const nextProposal = Array(n).fill(0);  // next proposal index for each proposer
  
  // Queue of free proposers
  const free: number[] = Array.from({ length: n }, (_, i) => i);

  while (free.length > 0) {
    const proposer = free.shift()!;
    
    if (nextProposal[proposer] >= n) continue; // exhausted all options
    
    const acceptor = proposerPrefs[proposer][nextProposal[proposer]];
    nextProposal[proposer]++;

    if (acceptorMatch[acceptor] === -1) {
      // Acceptor is free: tentatively match
      matching[proposer] = acceptor;
      acceptorMatch[acceptor] = proposer;
    } else {
      const currentProposer = acceptorMatch[acceptor];
      // Acceptor prefers new proposer?
      if (acceptorRank[acceptor][proposer] < acceptorRank[acceptor][currentProposer]) {
        // Accept new proposer, free current
        matching[proposer] = acceptor;
        acceptorMatch[acceptor] = proposer;
        matching[currentProposer] = -1;
        free.push(currentProposer);
      } else {
        // Reject: proposer stays free
        free.push(proposer);
      }
    }
  }

  return matching;
}

/**
 * Check if a matching is stable (no blocking pairs).
 */
export function isStableMatching(
  matching: number[],
  proposerPrefs: number[][],
  acceptorPrefs: number[][]
): boolean {
  const n = matching.length;
  
  const proposerRank: number[][] = proposerPrefs.map((prefs) => {
    const rank = Array(n).fill(0);
    prefs.forEach((acc, r) => { rank[acc] = r; });
    return rank;
  });
  const acceptorRank: number[][] = acceptorPrefs.map((prefs) => {
    const rank = Array(n).fill(0);
    prefs.forEach((prop, r) => { rank[prop] = r; });
    return rank;
  });

  // Check every (proposer, acceptor) pair for blocking
  for (let p = 0; p < n; p++) {
    for (let a = 0; a < n; a++) {
      if (matching[p] === a) continue;
      
      const pPrefersA = proposerRank[p][a] < proposerRank[p][matching[p]];
      
      // Find current partner of acceptor a
      const aCurrentPartner = matching.indexOf(a);
      const aPrefersP = aCurrentPartner === -1
        ? true
        : acceptorRank[a][p] < acceptorRank[a][aCurrentPartner];
      
      if (pPrefersA && aPrefersP) return false; // blocking pair
    }
  }
  return true;
}
