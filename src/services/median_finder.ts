class MaxHeap {
  private d: number[] = [];
  push(v: number) { this.d.push(v); let i = this.d.length-1; while(i>0){const p=(i-1)>>1;if(this.d[i]>this.d[p]){[this.d[i],this.d[p]]=[this.d[p],this.d[i]];i=p;}else break;} }
  pop(): number|undefined { if(!this.d.length)return undefined;const t=this.d[0];const l=this.d.pop()!;if(this.d.length){this.d[0]=l;let i=0;while(true){let mx=i;const a=2*i+1,b=2*i+2;if(a<this.d.length&&this.d[a]>this.d[mx])mx=a;if(b<this.d.length&&this.d[b]>this.d[mx])mx=b;if(mx===i)break;[this.d[i],this.d[mx]]=[this.d[mx],this.d[i]];i=mx;}}return t; }
  peek(): number|undefined { return this.d[0]; }
  get size() { return this.d.length; }
}

class MinHeapLocal {
  private d: number[] = [];
  push(v: number) { this.d.push(v); let i = this.d.length-1; while(i>0){const p=(i-1)>>1;if(this.d[i]<this.d[p]){[this.d[i],this.d[p]]=[this.d[p],this.d[i]];i=p;}else break;} }
  pop(): number|undefined { if(!this.d.length)return undefined;const t=this.d[0];const l=this.d.pop()!;if(this.d.length){this.d[0]=l;let i=0;while(true){let mn=i;const a=2*i+1,b=2*i+2;if(a<this.d.length&&this.d[a]<this.d[mn])mn=a;if(b<this.d.length&&this.d[b]<this.d[mn])mn=b;if(mn===i)break;[this.d[i],this.d[mn]]=[this.d[mn],this.d[i]];i=mn;}}return t; }
  peek(): number|undefined { return this.d[0]; }
  get size() { return this.d.length; }
}

export class MedianFinder {
  private lo = new MaxHeap();
  private hi = new MinHeapLocal();

  add(num: number): void {
    this.lo.push(num);
    this.hi.push(this.lo.pop()!);
    if (this.hi.size > this.lo.size) this.lo.push(this.hi.pop()!);
  }

  median(): number {
    return this.lo.size > this.hi.size ? this.lo.peek()! : (this.lo.peek()! + this.hi.peek()!) / 2;
  }
}
