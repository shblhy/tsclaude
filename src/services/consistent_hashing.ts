/**
 * Consistent Hashing with Virtual Nodes
 *
 * Consistent hashing is a distributed systems technique that minimizes
 * key remapping when nodes are added/removed from a cluster.
 *
 * Key properties:
 * - Adding/removing a node only remaps ~K/n keys (where K=total keys, n=nodes)
 * - Virtual nodes improve load distribution
 * - Used in: DynamoDB, Cassandra, Riak, Memcached, CDNs
 *
 * Implementation:
 * - Hash ring: sorted array of (hash, nodeName) virtual node positions
 * - Multiple virtual nodes per real node for better balance
 * - Key lookup: hash key, find next virtual node clockwise
 */

// Simple FNV-1a hash (deterministic, good distribution)
function fnv1a(key: string): number {
  let hash = 2166136261; // FNV offset basis
  for (let i = 0; i < key.length; i++) {
    hash ^= key.charCodeAt(i);
    hash = (hash * 16777619) >>> 0; // FNV prime, keep as 32-bit
  }
  return hash;
}

interface VirtualNode {
  hash: number;
  node: string;
}

export class ConsistentHashRing {
  private ring: VirtualNode[] = [];
  private nodes = new Set<string>();
  private readonly virtualNodesPerNode: number;

  constructor(virtualNodesPerNode = 150) {
    this.virtualNodesPerNode = virtualNodesPerNode;
  }

  /**
   * Add a physical node to the ring with multiple virtual nodes
   */
  addNode(node: string): void {
    if (this.nodes.has(node)) return;
    this.nodes.add(node);

    for (let i = 0; i < this.virtualNodesPerNode; i++) {
      const virtualKey = `${node}:${i}`;
      const hash = fnv1a(virtualKey);
      this.ring.push({ hash, node });
    }

    // Keep ring sorted by hash
    this.ring.sort((a, b) => a.hash - b.hash);
  }

  /**
   * Remove a physical node and all its virtual nodes
   */
  removeNode(node: string): void {
    if (!this.nodes.has(node)) return;
    this.nodes.delete(node);
    this.ring = this.ring.filter((vn) => vn.node !== node);
  }

  /**
   * Find the node responsible for a given key
   * Uses binary search to find the first virtual node >= key hash
   */
  getNode(key: string): string | undefined {
    if (this.ring.length === 0) return undefined;

    const hash = fnv1a(key);

    // Binary search for first position >= hash
    let lo = 0;
    let hi = this.ring.length - 1;

    if (hash > this.ring[hi].hash) {
      // Wrap around to first node
      return this.ring[0].node;
    }

    while (lo < hi) {
      const mid = (lo + hi) >> 1;
      if (this.ring[mid].hash < hash) {
        lo = mid + 1;
      } else {
        hi = mid;
      }
    }

    return this.ring[lo].node;
  }

  /**
   * Get list of physical nodes
   */
  getNodes(): string[] {
    return [...this.nodes];
  }

  /**
   * Get the k nodes responsible for a key (for replication)
   */
  getNodes_k(key: string, k: number): string[] {
    if (this.ring.length === 0) return [];

    const hash = fnv1a(key);
    const uniqueNodes: string[] = [];
    const seen = new Set<string>();

    let lo = 0;
    let hi = this.ring.length - 1;
    let startIdx = 0;

    if (hash > this.ring[hi].hash) {
      startIdx = 0;
    } else {
      while (lo < hi) {
        const mid = (lo + hi) >> 1;
        if (this.ring[mid].hash < hash) lo = mid + 1;
        else hi = mid;
      }
      startIdx = lo;
    }

    for (
      let i = 0;
      i < this.ring.length && uniqueNodes.length < k;
      i++
    ) {
      const idx = (startIdx + i) % this.ring.length;
      const node = this.ring[idx].node;
      if (!seen.has(node)) {
        seen.add(node);
        uniqueNodes.push(node);
      }
    }

    return uniqueNodes;
  }
}
