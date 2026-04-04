/**
 * QuadTree 四叉树空间索引
 * - 将2D空间递归划分为四个象限
 * - 支持点插入和矩形范围查询
 */

export interface Point2D {
  x: number;
  y: number;
}

export interface Rect {
  x: number;
  y: number;
  w: number;
  h: number;
}

function intersects(a: Rect, b: Rect): boolean {
  return !(b.x > a.x + a.w || b.x + b.w < a.x || b.y > a.y + a.h || b.y + b.h < a.y);
}

function contains(r: Rect, p: Point2D): boolean {
  return p.x >= r.x && p.x <= r.x + r.w && p.y >= r.y && p.y <= r.y + r.h;
}

export class QuadTree {
  private points: Point2D[] = [];
  private divided = false;
  private ne?: QuadTree;
  private nw?: QuadTree;
  private se?: QuadTree;
  private sw?: QuadTree;

  constructor(private bounds: Rect, private capacity: number) {}

  get size(): number {
    let n = this.points.length;
    if (this.divided) {
      n += (this.ne?.size ?? 0) + (this.nw?.size ?? 0) +
           (this.se?.size ?? 0) + (this.sw?.size ?? 0);
    }
    return n;
  }

  private subdivide(): void {
    const { x, y, w, h } = this.bounds;
    const hw = w / 2, hh = h / 2;
    this.ne = new QuadTree({ x: x + hw, y, w: hw, h: hh }, this.capacity);
    this.nw = new QuadTree({ x, y, w: hw, h: hh }, this.capacity);
    this.se = new QuadTree({ x: x + hw, y: y + hh, w: hw, h: hh }, this.capacity);
    this.sw = new QuadTree({ x, y: y + hh, w: hw, h: hh }, this.capacity);
    this.divided = true;
  }

  insert(p: Point2D): boolean {
    if (!contains(this.bounds, p)) return false;
    if (this.points.length < this.capacity) {
      this.points.push(p);
      return true;
    }
    if (!this.divided) this.subdivide();
    return (this.ne!.insert(p) || this.nw!.insert(p) ||
            this.se!.insert(p) || this.sw!.insert(p));
  }

  query(range: Rect): Point2D[] {
    if (!intersects(this.bounds, range)) return [];
    const found: Point2D[] = [];
    for (const p of this.points) {
      if (contains(range, p)) found.push(p);
    }
    if (this.divided) {
      found.push(...this.ne!.query(range));
      found.push(...this.nw!.query(range));
      found.push(...this.se!.query(range));
      found.push(...this.sw!.query(range));
    }
    return found;
  }
}
