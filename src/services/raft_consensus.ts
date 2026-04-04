/**
 * Raft Consensus Algorithm (Core State Machine)
 *
 * Raft is a consensus algorithm for managing a replicated log.
 * It is equivalent to (but more understandable than) Paxos.
 *
 * Key components:
 * 1. Leader Election: one server acts as leader per term
 * 2. Log Replication: leader accepts client requests, replicates to followers
 * 3. Safety: only one leader per term, committed entries are durable
 *
 * States: Follower -> Candidate -> Leader
 *
 * This is a deterministic simulation of Raft state logic (no actual networking).
 * Reference: "In Search of an Understandable Consensus Algorithm" - Ongaro, Ousterhout
 */

export enum RaftState {
  Follower = "Follower",
  Candidate = "Candidate",
  Leader = "Leader",
}

export interface LogEntry {
  term: number;
  command: string;
}

export class RaftNode {
  readonly id: string;
  state: RaftState = RaftState.Follower;
  currentTerm = 0;
  votedFor: string | null = null;
  log: LogEntry[] = [];
  commitIndex = 0;
  lastApplied = 0;

  // Leader state
  nextIndex: Map<string, number> = new Map();
  matchIndex: Map<string, number> = new Map();

  private votesReceived = new Set<string>();
  private readonly peers: string[];

  constructor(id: string, allNodes: string[]) {
    this.id = id;
    this.peers = allNodes.filter((n) => n !== id);
  }

  get quorumSize(): number {
    return Math.floor((this.peers.length + 1) / 2) + 1;
  }

  /**
   * Start an election: increment term, become candidate, vote for self
   */
  startElection(): void {
    this.currentTerm++;
    this.state = RaftState.Candidate;
    this.votedFor = this.id;
    this.votesReceived = new Set([this.id]);

    // Check if single-node cluster
    if (this.votesReceived.size >= this.quorumSize) {
      this.becomeLeader();
    }
  }

  /**
   * Process RequestVote RPC
   * Returns true if vote is granted
   */
  requestVote(
    candidateId: string,
    term: number,
    lastLogIndex: number,
    lastLogTerm: number
  ): boolean {
    // Update term if candidate has higher term
    if (term > this.currentTerm) {
      this.currentTerm = term;
      this.state = RaftState.Follower;
      this.votedFor = null;
    }

    // Reject if candidate's term is lower
    if (term < this.currentTerm) return false;

    // Grant vote if haven't voted this term
    if (this.votedFor !== null && this.votedFor !== candidateId) return false;

    // Check log is at least as up-to-date
    const myLastLogTerm = this.log.length > 0 ? this.log[this.log.length - 1].term : 0;
    const myLastLogIndex = this.log.length;

    if (lastLogTerm < myLastLogTerm) return false;
    if (lastLogTerm === myLastLogTerm && lastLogIndex < myLastLogIndex) return false;

    this.votedFor = candidateId;
    return true;
  }

  /**
   * Process a vote received from a peer
   */
  receiveVote(voterId: string, term: number, granted: boolean): void {
    if (this.state !== RaftState.Candidate) return;
    if (term > this.currentTerm) {
      this.receiveHigherTerm(term);
      return;
    }
    if (!granted) return;

    this.votesReceived.add(voterId);
    if (this.votesReceived.size >= this.quorumSize) {
      this.becomeLeader();
    }
  }

  /**
   * Become leader, initialize leader state
   */
  private becomeLeader(): void {
    this.state = RaftState.Leader;
    // Initialize nextIndex and matchIndex for all peers
    for (const peer of this.peers) {
      this.nextIndex.set(peer, this.log.length + 1);
      this.matchIndex.set(peer, 0);
    }
  }

  /**
   * Called when a higher term is discovered
   */
  receiveHigherTerm(term: number): void {
    if (term > this.currentTerm) {
      this.currentTerm = term;
      this.state = RaftState.Follower;
      this.votedFor = null;
    }
  }

  /**
   * Append a new entry to the log (leader only)
   */
  appendEntry(entry: Omit<LogEntry, "term">): void {
    if (this.state !== RaftState.Leader) {
      throw new Error("Only leader can append entries");
    }
    this.log.push({ term: this.currentTerm, ...entry });
  }

  /**
   * Process AppendEntries RPC (follower side)
   */
  appendEntries(
    leaderId: string,
    term: number,
    prevLogIndex: number,
    prevLogTerm: number,
    entries: LogEntry[],
    leaderCommit: number
  ): boolean {
    if (term < this.currentTerm) return false;

    if (term >= this.currentTerm) {
      this.currentTerm = term;
      this.state = RaftState.Follower;
    }

    // Consistency check
    if (prevLogIndex > 0) {
      if (this.log.length < prevLogIndex) return false;
      if (this.log[prevLogIndex - 1].term !== prevLogTerm) {
        this.log = this.log.slice(0, prevLogIndex - 1);
        return false;
      }
    }

    // Append new entries
    for (let i = 0; i < entries.length; i++) {
      const logIdx = prevLogIndex + i;
      if (logIdx < this.log.length) {
        if (this.log[logIdx].term !== entries[i].term) {
          this.log = this.log.slice(0, logIdx);
          this.log.push(entries[i]);
        }
      } else {
        this.log.push(entries[i]);
      }
    }

    if (leaderCommit > this.commitIndex) {
      this.commitIndex = Math.min(leaderCommit, this.log.length);
    }

    return true;
  }
}

/**
 * RaftCluster: simulates a cluster of Raft nodes for testing
 */
export class RaftCluster {
  private nodes: Map<string, RaftNode>;
  private leader: string | null = null;

  constructor(nodeIds: string[]) {
    this.nodes = new Map(
      nodeIds.map((id) => [id, new RaftNode(id, nodeIds)])
    );
  }

  triggerElection(candidateId: string): void {
    const candidate = this.nodes.get(candidateId)!;
    candidate.startElection();

    if (candidate.state === RaftState.Leader) {
      this.leader = candidateId;
      return;
    }

    // Send RequestVote to all other nodes
    for (const [peerId, peer] of this.nodes) {
      if (peerId === candidateId) continue;
      const lastLogIndex = candidate.log.length;
      const lastLogTerm = lastLogIndex > 0 ? candidate.log[lastLogIndex - 1].term : 0;
      const granted = peer.requestVote(
        candidateId,
        candidate.currentTerm,
        lastLogIndex,
        lastLogTerm
      );
      candidate.receiveVote(peerId, candidate.currentTerm, granted);

      if (candidate.state === RaftState.Leader) {
        this.leader = candidateId;
        return;
      }
    }
  }

  runElection(): void {
    // First node tries to become leader
    const firstId = [...this.nodes.keys()][0];
    this.triggerElection(firstId);
  }

  getLeader(): string | null {
    return this.leader;
  }

  getNode(id: string): RaftNode | undefined {
    return this.nodes.get(id);
  }
}
