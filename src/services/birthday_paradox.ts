/**
 * Birthday Paradox Probability Calculator
 * Computes probability that at least two people share a birthday
 * in a group of n people with d equally likely birthdays.
 * P(collision) = 1 - d!/(d^n * (d-n)!)  for n <= d
 *             = 1 - prod_{k=0}^{n-1} (1 - k/d)
 */

export function birthdayProbability(n: number, d = 365): number {
  if (n <= 1) return 0;
  if (n > d) return 1;
  // P(no collision) = prod_{k=0}^{n-1}(1 - k/d)
  let noCollision = 1;
  for (let k = 1; k < n; k++) {
    noCollision *= (d - k) / d;
    if (noCollision <= 0) return 1;
  }
  return 1 - noCollision;
}

export function peopleForProbability(targetProb: number, d = 365): number {
  if (targetProb <= 0) return 1;
  if (targetProb >= 1) return d + 1;
  let noCollision = 1;
  for (let n = 2; n <= d + 1; n++) {
    noCollision *= (d - n + 1) / d;
    if (1 - noCollision >= targetProb) return n;
  }
  return d + 1;
}

export function birthdayExpectedCollisions(n: number, d = 365): number {
  // E[collisions] = C(n,2) * (1/d)
  // More precisely: E = C(n,2) / d
  if (n <= 1) return 0;
  return (n * (n - 1)) / (2 * d);
}

export function monteCarloBirthday(n: number, d = 365, trials = 10000): number {
  let collisions = 0;
  for (let t = 0; t < trials; t++) {
    const birthdays = new Set<number>();
    let hasCollision = false;
    for (let i = 0; i < n; i++) {
      const b = Math.floor(Math.random() * d);
      if (birthdays.has(b)) {
        hasCollision = true;
        break;
      }
      birthdays.add(b);
    }
    if (hasCollision) collisions++;
  }
  return collisions / trials;
}
