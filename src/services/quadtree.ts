/**
 * Quadtree - 2D spatial partitioning data structure.
 * Supports efficient range queries for 2D points.
 */
export interface Point {
  x: number;
  y: number;
  data?: unknown;
}

export interface Rectangle {
  x: number;
  y: number;
  width: number;
  height: number;
}

function rectContains(rect: Rectangle, point: Point): boolean {
  return point.x >= rect.x && point.x < rect.x + rect.width &&
         point.y >= rect.y && point.y < rect.y + rect.height;
}

function rectIntersects(a: Rectangle, b: Rectangle): boolean {
  return !(b.x >= a.x + a.width || b.x + b.width <= a.x ||
           b.y >= a.y + a.height || b.y + b.height <= a.y);
}

export class Quadtree {
  private boundary: Rectangle;
  private capacity: number;
  private points: Point[] = [];
  private divided = false;
  private ne: Quadtree | null = null;
  private nw: Quadtree | null = null;
  private se: Quadtree | null = null;
  private sw: Quadtree | null = null;

  constructor(boundary: Rectangle, capacity = 4) {
    this.boundary = boundary;
    this.capacity = capacity;
  }

  private subdivide(): void {
    const { x, y, width, height } = this.boundary;
    const hw = width / 2;
    const hh = height / 2;
    this.ne = new Quadtree({ x: x + hw, y, width: hw, height: hh }, this.capacity);
    this.nw = new Quadtree({ x, y, width: hw, height: hh }, this.capacity);
    this.se = new Quadtree({ x: x + hw, y: y + hh, width: hw, height: hh }, this.capacity);
    this.sw = new Quadtree({ x, y: y + hh, width: hw, height: hh }, this.capacity);
    this.divided = true;
  }

  insert(point: Point): boolean {
    if (!rectContains(this.boundary, point)) return false;

    if (this.points.length < this.capacity && !this.divided) {
      this.points.push(point);
      return true;
    }

    if (!this.divided) this.subdivide();

    return (this.ne?.insert(point) || this.nw?.insert(point) ||
            this.se?.insert(point) || this.sw?.insert(point)) ?? false;
  }

  query(range: Rectangle): Point[] {
    const found: Point[] = [];
    if (!rectIntersects(this.boundary, range)) return found;

    for (const p of this.points) {
      if (rectContains(range, p)) found.push(p);
    }

    if (this.divided) {
      found.push(...(this.ne?.query(range) ?? []));
      found.push(...(this.nw?.query(range) ?? []));
      found.push(...(this.se?.query(range) ?? []));
      found.push(...(this.sw?.query(range) ?? []));
    }

    return found;
  }

  size(): number {
    let count = this.points.length;
    if (this.divided) {
      count += (this.ne?.size() ?? 0) + (this.nw?.size() ?? 0) +
               (this.se?.size() ?? 0) + (this.sw?.size() ?? 0);
    }
    return count;
  }

  clear(): void {
    this.points = [];
    this.divided = false;
    this.ne = this.nw = this.se = this.sw = null;
  }
}
