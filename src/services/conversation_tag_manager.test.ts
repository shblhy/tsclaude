import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { ConversationTagManager } from "./conversation_tag_manager.js";

describe("ConversationTagManager", () => {
  describe("addTag", () => {
    it("adds a tag to a conversation", () => {
      const m = new ConversationTagManager();
      m.addTag("conv1", "bug");
      assert.deepEqual(m.getTags("conv1"), ["bug"]);
    });

    it("adds multiple tags to same conversation", () => {
      const m = new ConversationTagManager();
      m.addTag("conv1", "bug");
      m.addTag("conv1", "urgent");
      const tags = m.getTags("conv1");
      assert.ok(tags.includes("bug"));
      assert.ok(tags.includes("urgent"));
    });

    it("returns false for duplicate tag", () => {
      const m = new ConversationTagManager();
      assert.equal(m.addTag("conv1", "bug"), true);
      assert.equal(m.addTag("conv1", "bug"), false);
    });

    it("tags are isolated per conversation", () => {
      const m = new ConversationTagManager();
      m.addTag("conv1", "bug");
      assert.deepEqual(m.getTags("conv2"), []);
    });
  });

  describe("removeTag", () => {
    it("removes existing tag", () => {
      const m = new ConversationTagManager();
      m.addTag("conv1", "bug");
      assert.equal(m.removeTag("conv1", "bug"), true);
      assert.deepEqual(m.getTags("conv1"), []);
    });

    it("returns false for nonexistent tag", () => {
      const m = new ConversationTagManager();
      assert.equal(m.removeTag("conv1", "bug"), false);
    });

    it("returns false for unknown conversation", () => {
      const m = new ConversationTagManager();
      assert.equal(m.removeTag("unknown", "bug"), false);
    });
  });

  describe("getTags", () => {
    it("returns empty array for unknown conversation", () => {
      const m = new ConversationTagManager();
      assert.deepEqual(m.getTags("unknown"), []);
    });

    it("returns copy of tags array", () => {
      const m = new ConversationTagManager();
      m.addTag("conv1", "bug");
      const tags = m.getTags("conv1");
      tags.push("injected");
      assert.deepEqual(m.getTags("conv1"), ["bug"]);
    });
  });

  describe("findByTag", () => {
    it("returns conversations with given tag", () => {
      const m = new ConversationTagManager();
      m.addTag("conv1", "bug");
      m.addTag("conv2", "bug");
      m.addTag("conv3", "feature");
      const result = m.findByTag("bug");
      assert.ok(result.includes("conv1"));
      assert.ok(result.includes("conv2"));
      assert.equal(result.length, 2);
    });

    it("returns empty for unknown tag", () => {
      const m = new ConversationTagManager();
      assert.deepEqual(m.findByTag("unknown"), []);
    });
  });

  describe("findByTags (AND logic)", () => {
    it("returns conversations having all given tags", () => {
      const m = new ConversationTagManager();
      m.addTag("conv1", "bug");
      m.addTag("conv1", "urgent");
      m.addTag("conv2", "bug");
      const result = m.findByTags(["bug", "urgent"]);
      assert.deepEqual(result, ["conv1"]);
    });

    it("returns all conversations for empty tags array", () => {
      const m = new ConversationTagManager();
      m.addTag("conv1", "bug");
      m.addTag("conv2", "feature");
      const result = m.findByTags([]);
      assert.equal(result.length, 2);
    });
  });

  describe("getAllTags", () => {
    it("returns all unique tags across conversations", () => {
      const m = new ConversationTagManager();
      m.addTag("conv1", "bug");
      m.addTag("conv2", "bug");
      m.addTag("conv2", "feature");
      const all = m.getAllTags();
      assert.equal(all.size, 2);
      assert.ok(all.has("bug"));
      assert.ok(all.has("feature"));
    });

    it("returns empty set when no tags", () => {
      const m = new ConversationTagManager();
      assert.equal(m.getAllTags().size, 0);
    });
  });

  describe("clearConversation", () => {
    it("removes all tags from a conversation", () => {
      const m = new ConversationTagManager();
      m.addTag("conv1", "bug");
      m.addTag("conv1", "urgent");
      m.clearConversation("conv1");
      assert.deepEqual(m.getTags("conv1"), []);
    });

    it("does not affect other conversations", () => {
      const m = new ConversationTagManager();
      m.addTag("conv1", "bug");
      m.addTag("conv2", "feature");
      m.clearConversation("conv1");
      assert.deepEqual(m.getTags("conv2"), ["feature"]);
    });
  });

  describe("renameTag", () => {
    it("renames tag across all conversations", () => {
      const m = new ConversationTagManager();
      m.addTag("conv1", "bug");
      m.addTag("conv2", "bug");
      m.renameTag("bug", "defect");
      assert.ok(m.getTags("conv1").includes("defect"));
      assert.ok(m.getTags("conv2").includes("defect"));
      assert.equal(m.findByTag("bug").length, 0);
    });

    it("returns count of updated conversations", () => {
      const m = new ConversationTagManager();
      m.addTag("conv1", "bug");
      m.addTag("conv2", "bug");
      assert.equal(m.renameTag("bug", "defect"), 2);
    });

    it("returns 0 for unknown tag", () => {
      const m = new ConversationTagManager();
      assert.equal(m.renameTag("unknown", "other"), 0);
    });
  });

  describe("stats", () => {
    it("returns tag counts", () => {
      const m = new ConversationTagManager();
      m.addTag("conv1", "bug");
      m.addTag("conv2", "bug");
      m.addTag("conv3", "feature");
      const stats = m.stats();
      assert.equal(stats.get("bug"), 2);
      assert.equal(stats.get("feature"), 1);
    });

    it("returns empty map when no tags", () => {
      const m = new ConversationTagManager();
      assert.equal(m.stats().size, 0);
    });
  });
});
