function makeUF(n: number) {
  const p = Array.from({length:n},(_,i)=>i), r = new Array(n).fill(0);
  const find = (x:number):number => p[x]===x?x:p[x]=find(p[x]);
  const union = (x:number,y:number):boolean => {
    const rx=find(x),ry=find(y); if(rx===ry)return false;
    r[rx]<r[ry]?p[rx]=ry:r[rx]>r[ry]?p[ry]=rx:(p[ry]=rx,r[rx]++); return true;
  };
  return { find, union };
}

export function kruskal(n: number, edges: [number,number,number][]): {totalWeight:number,edges:[number,number,number][]} {
  const sorted = [...edges].sort((a,b)=>a[2]-b[2]);
  const uf = makeUF(n);
  const mst: [number,number,number][] = [];
  let totalWeight = 0;
  for (const [u,v,w] of sorted) {
    if (uf.union(u,v)) { mst.push([u,v,w]); totalWeight+=w; }
  }
  return { totalWeight, edges: mst };
}
