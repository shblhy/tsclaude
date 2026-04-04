export function gramSchmidtOrthogonalization(basis: number[][]): number[][] {
  const n = basis.length;
  const gs: number[][] = [];
  
  for (let i = 0; i < n; i++) {
    let v = [...basis[i]];
    for (let j = 0; j < i; j++) {
      const mu = dot(basis[i], gs[j]) / dot(gs[j], gs[j]);
      v = v.map((x, k) => x - mu * gs[j][k]);
    }
    gs.push(v);
  }
  return gs;
}

function dot(a: number[], b: number[]): number {
  return a.reduce((s, x, i) => s + x * b[i], 0);
}

function norm2(v: number[]): number {
  return dot(v, v);
}

export function lllReduce(inputBasis: number[][], delta = 0.75): number[][] {
  const basis = inputBasis.map(v => [...v]);
  const n = basis.length;
  
  let k = 1;
  while (k < n) {
    const gs = gramSchmidtOrthogonalization(basis);
    
    // Size reduction
    for (let j = k - 1; j >= 0; j--) {
      const mu = Math.round(dot(basis[k], gs[j]) / norm2(gs[j]));
      if (mu !== 0) {
        basis[k] = basis[k].map((x, i) => x - mu * basis[j][i]);
      }
    }
    
    // Lovász condition
    const gsNew = gramSchmidtOrthogonalization(basis);
    const mu_k = dot(basis[k], gsNew[k-1]) / norm2(gsNew[k-1]);
    
    if (norm2(gsNew[k]) >= (delta - mu_k * mu_k) * norm2(gsNew[k-1])) {
      k++;
    } else {
      // Swap
      [basis[k], basis[k-1]] = [basis[k-1], basis[k]];
      k = Math.max(1, k - 1);
    }
  }
  
  return basis;
}
