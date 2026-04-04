/**
 * ReedSolomon - RS(n, k) error-correcting code over GF(2^8)
 * Uses primitive polynomial x^8 + x^4 + x^3 + x^2 + 1 (0x11d).
 */

const PRIM = 0x11d;
const GF_SIZE = 256;

// Precompute log/exp tables for GF(2^8)
const gfExp = new Uint8Array(GF_SIZE * 2);
const gfLog = new Uint8Array(GF_SIZE);
(function buildTables() {
  let x = 1;
  for (let i = 0; i < GF_SIZE - 1; i++) {
    gfExp[i] = x;
    gfLog[x] = i;
    x <<= 1;
    if (x >= GF_SIZE) x ^= PRIM;
  }
  for (let i = GF_SIZE - 1; i < GF_SIZE * 2; i++) {
    gfExp[i] = gfExp[i - (GF_SIZE - 1)];
  }
})();

export function gfMul(a: number, b: number): number {
  if (a === 0 || b === 0) return 0;
  return gfExp[(gfLog[a] + gfLog[b]) % (GF_SIZE - 1)];
}

function gfPow(x: number, power: number): number {
  return gfExp[(gfLog[x] * power) % (GF_SIZE - 1)];
}

function gfInv(x: number): number {
  return gfExp[GF_SIZE - 1 - gfLog[x]];
}

function polyMul(p: number[], q: number[]): number[] {
  const r = new Array(p.length + q.length - 1).fill(0);
  for (let i = 0; i < p.length; i++) {
    for (let j = 0; j < q.length; j++) {
      r[i + j] ^= gfMul(p[i], q[j]);
    }
  }
  return r;
}

function polyEval(p: number[], x: number): number {
  let y = 0;
  for (let i = 0; i < p.length; i++) {
    y = gfMul(y, x) ^ p[i];
  }
  return y;
}

function generatorPoly(nsym: number): number[] {
  let g = [1];
  for (let i = 0; i < nsym; i++) {
    g = polyMul(g, [1, gfPow(2, i)]);
  }
  return g;
}

/** Encode data with nsym parity symbols */
export function rsEncode(data: number[], nsym: number): number[] {
  const gen = generatorPoly(nsym);
  const msg = [...data, ...new Array(nsym).fill(0)];
  for (let i = 0; i < data.length; i++) {
    const coef = msg[i];
    if (coef !== 0) {
      for (let j = 1; j < gen.length; j++) {
        msg[i + j] ^= gfMul(gen[j], coef);
      }
    }
  }
  return [...data, ...msg.slice(data.length)];
}

/** Decode RS codeword, correcting errors; returns original data */
export function rsDecode(msg: number[], nsym: number): number[] {
  const syndromes = new Array(nsym).fill(0).map((_, i) => polyEval(msg, gfPow(2, i)));
  const hasError = syndromes.some(s => s !== 0);
  if (!hasError) return msg.slice(0, msg.length - nsym);

  // Find error locator via Berlekamp-Massey
  let errLoc = [1];
  let oldLoc = [1];
  for (let i = 0; i < nsym; i++) {
    oldLoc = [...oldLoc, 0];
    let delta = syndromes[i];
    for (let j = 1; j < errLoc.length; j++) {
      delta ^= gfMul(errLoc[errLoc.length - 1 - j], syndromes[i - j]);
    }
    if (delta !== 0) {
      if (oldLoc.length > errLoc.length) {
        const newLoc = oldLoc.map(v => gfMul(v, delta));
        oldLoc = errLoc.map(v => gfMul(v, gfInv(delta)));
        errLoc = newLoc;
      }
      for (let j = 0; j < oldLoc.length; j++) {
        errLoc[errLoc.length - 1 - j] ^= gfMul(delta, oldLoc[oldLoc.length - 1 - j]);
      }
    }
  }

  // Find error positions via Chien search
  const errPos: number[] = [];
  for (let i = 0; i < msg.length; i++) {
    if (polyEval(errLoc, gfPow(2, i)) === 0) {
      errPos.push(msg.length - 1 - i);
    }
  }

  // Forney algorithm for error magnitudes
  const errEval = syndromes.slice(0, errLoc.length - 1);
  const corrected = [...msg];
  for (let i = 0; i < errPos.length; i++) {
    const xi = gfPow(2, errPos[i]);
    let xiInv = gfInv(xi);
    let errLocPrime = 1;
    for (let j = 0; j < errPos.length; j++) {
      if (j !== i) {
        errLocPrime = gfMul(errLocPrime, 1 ^ gfMul(gfPow(2, errPos[j]), xiInv));
      }
    }
    let y = polyEval(errEval.slice().reverse(), xiInv);
    y = gfMul(gfPow(xi, 1), y);
    const magnitude = gfMul(y, gfInv(errLocPrime));
    corrected[errPos[i]] ^= magnitude;
  }

  return corrected.slice(0, msg.length - nsym);
}
