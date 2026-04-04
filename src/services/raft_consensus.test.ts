import { strict as assert } from "assert";
import { test } from "node:test";
import { RaftNode, RaftState, RaftCluster } from "./raft_consensus.js";

test("RaftNode: initial state is Follower", () => {
  const node = new RaftNode("node1", ["node1", "node2", "node3"]);
  assert.equal(node.state, RaftState.Follower);
  assert.equal(node.currentTerm, 0);
  assert.equal(node.votedFor, null);
});

test("RaftNode: follower starts election when timeout", () => {
  const node = new RaftNode("node1", ["node1", "node2", "node3"]);
  node.startElection();
  assert.equal(node.state, RaftState.Candidate);
  assert.equal(node.currentTerm, 1);
  assert.equal(node.votedFor, "node1"); // voted for itself
});

test("RaftNode: candidate wins election with majority votes", () => {
  const node = new RaftNode("node1", ["node1", "node2", "node3"]);
  node.startElection();
  // Receive vote from node2 (node1 already voted for itself = 2/3 majority)
  node.receiveVote("node2", 1, true);
  assert.equal(node.state, RaftState.Leader);
});

test("RaftNode: candidate does not win with minority", () => {
  const node = new RaftNode("node1", ["node1", "node2", "node3", "node4", "node5"]);
  node.startElection();
  // Only 1 additional vote for 2/5 total - not majority
  node.receiveVote("node2", 1, true);
  assert.equal(node.state, RaftState.Candidate);
});

test("RaftNode: grant vote for candidate with higher term", () => {
  const node = new RaftNode("node2", ["node1", "node2", "node3"]);
  const granted = node.requestVote("node1", 1, 0, 0);
  assert.equal(granted, true);
  assert.equal(node.votedFor, "node1");
  assert.equal(node.currentTerm, 1);
});

test("RaftNode: reject vote for candidate with same term and already voted", () => {
  const node = new RaftNode("node2", ["node1", "node2", "node3"]);
  node.requestVote("node1", 1, 0, 0);
  const granted = node.requestVote("node3", 1, 0, 0);
  assert.equal(granted, false);
});

test("RaftNode: leader appends log entry", () => {
  const node = new RaftNode("node1", ["node1"]);
  node.startElection(); // becomes leader immediately (single node)
  node.appendEntry({ command: "set x 1" });
  assert.equal(node.log.length, 1);
  assert.equal(node.log[0].command, "set x 1");
});

test("RaftCluster: single node cluster elects leader", () => {
  const cluster = new RaftCluster(["s1"]);
  cluster.triggerElection("s1");
  assert.equal(cluster.getLeader(), "s1");
});

test("RaftCluster: 3-node cluster elects leader", () => {
  const cluster = new RaftCluster(["s1", "s2", "s3"]);
  cluster.runElection();
  const leader = cluster.getLeader();
  assert.ok(leader !== null);
  assert.ok(["s1", "s2", "s3"].includes(leader));
});

test("RaftNode: revert to follower on higher term", () => {
  const node = new RaftNode("node1", ["node1", "node2", "node3"]);
  node.startElection(); // term = 1, candidate
  node.receiveHigherTerm(5);
  assert.equal(node.state, RaftState.Follower);
  assert.equal(node.currentTerm, 5);
});
